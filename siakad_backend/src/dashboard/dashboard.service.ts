import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    // 1. Total Active Students
    const totalActiveStudents = await this.prisma.mahasiswa.count({
      where: {
        statusAkademik: 'AKTIF',
      },
    });

    // 2. KRS Completion (Students with approved KRS / Total Active Students)
    const krsApprovedCount = await this.prisma.mahasiswa.count({
      where: {
        statusAkademik: 'AKTIF',
        krs: {
          some: {
            statusApproval: 'DISETUJUI',
          }
        }
      },
    });
    const krsCompletionRate = totalActiveStudents > 0 ? Math.round((krsApprovedCount / totalActiveStudents) * 100) : 0;

    // 3. Total Revenue (Assuming from LUNAS tagihan)
    const revenueResult = await this.prisma.tagihanPembayaran.aggregate({
      _sum: {
        nominal: true,
      },
      where: {
        statusBayar: 'LUNAS',
      },
    });
    const totalRevenue = revenueResult._sum.nominal ? Number(revenueResult._sum.nominal) : 0;

    // 4. Pending Approvals (KRS)
    const pendingApprovals = await this.prisma.krs.count({
      where: {
        statusApproval: 'PENDING',
      },
    });

    return {
      totalActiveStudents,
      krsCompletionRate,
      totalRevenue,
      pendingApprovals,
    };
  }

  async getMahasiswaSummary(nim: string) {
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
      include: {
        user: { select: { namaLengkap: true, email: true, fotoProfil: true } },
        dosenWali: { include: { user: { select: { namaLengkap: true } } } },
        krs: {
          include: {
            jadwal: { include: { mataKuliah: true } },
          },
        },
      },
    });

    if (!mahasiswa) throw new NotFoundException('Mahasiswa tidak ditemukan');

    const sksAmbil = mahasiswa.krs.reduce((sum, k) => sum + k.jadwal.mataKuliah.sks, 0);

    // Compute GPA (IPK)
    const khs = await this.prisma.khs.findMany({
      where: { nim },
      include: { krs: { include: { jadwal: { include: { mataKuliah: true } } } } },
    });
    let totalBobot = 0, totalSks = 0;
    for (const k of khs) {
      const sks = k.krs.jadwal.mataKuliah.sks;
      const bobot = k.nilaiHurufId ? Number((await this.prisma.skalaNilai.findUnique({ where: { nilaiHuruf: k.nilaiHurufId } }))?.bobotIndeks ?? 0) : 0;
      totalBobot += sks * bobot;
      totalSks += sks;
    }
    const ipk = totalSks > 0 ? Math.round((totalBobot / totalSks) * 100) / 100 : 0;

    const activeTahun = '2025/2026';
    const activeSemester = 'GANJIL';
    const tagihan = await this.prisma.tagihanPembayaran.findFirst({
      where: { nim, tahunAkademik: activeTahun, semesterTipe: activeSemester },
    });

    const announcements = await this.prisma.pengumuman.findMany({
      where: {
        OR: [
          { targetAudien: 'SEMUA' },
          { targetAudien: 'MAHASISWA' },
        ],
        AND: [
          { OR: [{ targetAngkatan: null }, { targetAngkatan: mahasiswa.angkatan }] }
        ]
      },
      include: { author: { select: { namaLengkap: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    const statusPengisian =
      mahasiswa.krs.length === 0 ? 'BELUM_ISI'
      : mahasiswa.krs.some(k => k.statusApproval === 'PENDING') ? 'MENUNGGU_PERSETUJUAN'
      : 'DISETUJUI';

    return {
      nim,
      namaLengkap: mahasiswa.user.namaLengkap,
      email: mahasiswa.user.email,
      fotoProfil: mahasiswa.user.fotoProfil,
      statusAkademik: mahasiswa.statusAkademik,
      dosenWali: mahasiswa.dosenWali?.user.namaLengkap ?? 'Belum Ditentukan',
      ipk,
      sksAmbil,
      statusKrs: statusPengisian,
      tagihanUkt: tagihan ? {
        id: tagihan.id,
        nominal: Number(tagihan.nominal),
        statusBayar: tagihan.statusBayar,
        vaNumber: tagihan.vaNumber,
      } : null,
      pengumuman: announcements,
    };
  }

  async getDosenSummary(nidn: string) {
    const dosen = await this.prisma.dosen.findUnique({
      where: { nidn },
      include: {
        user: { select: { namaLengkap: true, email: true, fotoProfil: true } },
        bimbingan: { where: { statusAkademik: 'AKTIF' } },
        jadwalKuliah: {
          where: { tahunAkademik: '2025/2026', semesterTipe: 'GANJIL' },
          include: { mataKuliah: true },
        },
      },
    });

    if (!dosen) throw new NotFoundException('Dosen tidak ditemukan');

    const totalBimbingan = dosen.bimbingan.length;
    const totalKelas = dosen.jadwalKuliah.length;

    const pendingGrades = await this.prisma.khs.count({
      where: {
        nilaiAngka: null,
        krs: {
          jadwal: {
            nidnDosen: nidn,
            tahunAkademik: '2025/2026',
            semesterTipe: 'GANJIL',
          },
        },
      },
    });

    const days = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
    const todayName = days[new Date().getDay()];
    const todaySchedule = dosen.jadwalKuliah.filter(j => j.hari.toUpperCase() === todayName);

    const announcements = await this.prisma.pengumuman.findMany({
      where: {
        OR: [
          { targetAudien: 'SEMUA' },
          { targetAudien: 'DOSEN' },
        ],
      },
      include: { author: { select: { namaLengkap: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return {
      nidn,
      namaLengkap: dosen.user.namaLengkap,
      email: dosen.user.email,
      fotoProfil: dosen.user.fotoProfil,
      spesialisasi: dosen.spesialisasi,
      totalBimbingan,
      totalKelas,
      pendingGrades,
      todaySchedule: todaySchedule.map(s => ({
        id: s.id,
        mataKuliah: s.mataKuliah.namaMk,
        ruangan: s.ruangan,
        jam: `${s.jamMulai.toTimeString().substring(0, 5)} - ${s.jamSelesai.toTimeString().substring(0, 5)}`,
      })),
      pengumuman: announcements,
    };
  }
}
