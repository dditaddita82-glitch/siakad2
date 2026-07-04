import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JadwalService } from '../jadwal/jadwal.service';
import { PilihKrsDto, ApprovalKrsDto } from './dto/krs.dto';

// Aturan batas SKS berdasarkan IPK
const getBatasSks = (ipk: number): number => {
  if (ipk >= 3.0) return 24;
  if (ipk >= 2.5) return 21;
  if (ipk >= 2.0) return 18;
  return 15;
};

@Injectable()
export class KrsService {
  constructor(
    private prisma: PrismaService,
    private jadwalService: JadwalService,
  ) {}

  // ── MAHASISWA ──────────────────────────────────────────────────────────────

  async getStatus(nim: string) {
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
      include: {
        krs: {
          include: {
            jadwal: { include: { mataKuliah: true } },
          },
        },
      },
    });
    if (!mahasiswa) throw new NotFoundException('Mahasiswa tidak ditemukan');

    const totalSksAmbil = mahasiswa.krs.reduce(
      (sum, k) => sum + k.jadwal.mataKuliah.sks, 0,
    );

    // Hitung IPK dari KHS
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
    const ipk = totalSks > 0 ? totalBobot / totalSks : 0;
    const batasSks = getBatasSks(ipk);

    const statusPengisian =
      mahasiswa.krs.length === 0 ? 'BELUM_ISI'
      : mahasiswa.krs.some(k => k.statusApproval === 'PENDING') ? 'MENUNGGU_PERSETUJUAN'
      : 'DISETUJUI';

    return {
      nim,
      statusPengisian,
      ipk: Math.round(ipk * 100) / 100,
      batasSks,
      sksAmbil: totalSksAmbil,
      sisaSks: batasSks - totalSksAmbil,
      daftarKrs: mahasiswa.krs,
    };
  }

  async getMatakuliahTersedia(tahunAkademik: string, semesterTipe: string) {
    return this.jadwalService.findAll(tahunAkademik, semesterTipe as any);
  }

  async pilihKrs(nim: string, dto: PilihKrsDto) {
    // 1. Validasi bentrok jam
    const { bentrok, detail } = await this.jadwalService.checkBentrok(dto.jadwalIds);
    if (bentrok) {
      throw new BadRequestException({ message: 'Terdapat bentrok jadwal', detail });
    }

    return this.prisma.$transaction(async (tx) => {
      const results: any[] = [];
      for (const jadwalId of dto.jadwalIds) {
        // Lock row
        const jadwals: any[] = await tx.$queryRaw`
          SELECT * FROM "jadwal_kuliah" WHERE id = ${jadwalId} FOR UPDATE
        `;
        if (jadwals.length === 0) {
          throw new NotFoundException(`Jadwal #${jadwalId} tidak ditemukan`);
        }
        const jadwal = jadwals[0];
        if (jadwal.terisi >= jadwal.kuota) {
          throw new BadRequestException(`Kuota kelas jadwal #${jadwalId} sudah penuh`);
        }

        const existing = await tx.krs.findUnique({
          where: { nim_jadwalId: { nim, jadwalId } },
        });
        if (existing) continue; // Skip yang sudah ada

        // Increment terisi
        await tx.jadwalKuliah.update({
          where: { id: jadwalId },
          data: { terisi: { increment: 1 } },
        });

        const krs = await tx.krs.create({
          data: { nim, jadwalId, statusApproval: 'PENDING' },
          include: { jadwal: { include: { mataKuliah: true } } },
        });
        results.push(krs);
      }

      return results;
    });
  }

  async batalKrs(nim: string, krsId: number) {
    return this.prisma.$transaction(async (tx) => {
      const krs = await tx.krs.findFirst({
        where: { id: krsId, nim },
      });
      if (!krs) throw new NotFoundException('KRS tidak ditemukan');
      if (krs.statusApproval === 'DISETUJUI') {
        throw new ForbiddenException('KRS yang sudah disetujui tidak dapat dibatalkan');
      }

      if (krs.statusApproval === 'PENDING') {
        // Decrement terisi
        await tx.jadwalKuliah.update({
          where: { id: krs.jadwalId },
          data: { terisi: { decrement: 1 } },
        });
      }

      return tx.krs.delete({ where: { id: krsId } });
    });
  }

  // ── ADMIN ──────────────────────────────────────────────────────────────────

  async getRekapKrs() {
    const [totalAktif, sudahIsi, pending] = await Promise.all([
      this.prisma.mahasiswa.count({ where: { statusAkademik: 'AKTIF' } }),
      this.prisma.krs.groupBy({
        by: ['nim'],
        _count: true,
      }).then(r => r.length),
      this.prisma.krs.count({ where: { statusApproval: 'PENDING' } }),
    ]);

    return {
      totalMahasiswaAktif: totalAktif,
      sudahMengisiKrs: sudahIsi,
      belumMengisiKrs: totalAktif - sudahIsi,
      menungguPersetujuan: pending,
    };
  }

  async approvalKrs(krsId: number, dto: ApprovalKrsDto) {
    return this.prisma.$transaction(async (tx) => {
      const krs = await tx.krs.findUnique({
        where: { id: krsId },
        include: { khs: true },
      });
      if (!krs) throw new NotFoundException('KRS tidak ditemukan');

      const oldStatus = krs.statusApproval;
      const newStatus = dto.statusApproval;

      // 1. Handling decrement of kuota if transitioning to DITOLAK
      if ((oldStatus === 'PENDING' || oldStatus === 'DISETUJUI') && newStatus === 'DITOLAK') {
        await tx.jadwalKuliah.update({
          where: { id: krs.jadwalId },
          data: { terisi: { decrement: 1 } },
        });
        if (krs.khs) {
          await tx.khs.delete({ where: { krsId } });
        }
      }

      // 2. Handling increment of kuota if transitioning from DITOLAK to DISETUJUI
      if (oldStatus === 'DITOLAK' && newStatus === 'DISETUJUI') {
        const jadwals: any[] = await tx.$queryRaw`
          SELECT * FROM "jadwal_kuliah" WHERE id = ${krs.jadwalId} FOR UPDATE
        `;
        const jadwal = jadwals[0];
        if (jadwal.terisi >= jadwal.kuota) {
          throw new BadRequestException('Kuota kelas sudah penuh');
        }
        await tx.jadwalKuliah.update({
          where: { id: krs.jadwalId },
          data: { terisi: { increment: 1 } },
        });
      }

      // 3. Handling KHS placeholder creation
      if (newStatus === 'DISETUJUI' && oldStatus !== 'DISETUJUI') {
        // Create KHS placeholder if not already exists
        const existingKhs = await tx.khs.findUnique({ where: { krsId } });
        if (!existingKhs) {
          await tx.khs.create({
            data: {
              nim: krs.nim,
              krsId: krs.id,
            },
          });
        }
      } else if (newStatus !== 'DISETUJUI' && oldStatus === 'DISETUJUI') {
        // Delete KHS placeholder if status changed back from approved
        const existingKhs = await tx.khs.findUnique({ where: { krsId } });
        if (existingKhs) {
          await tx.khs.delete({ where: { krsId } });
        }
      }

      return tx.krs.update({
        where: { id: krsId },
        data: {
          statusApproval: newStatus,
          catatanDosen: dto.catatanDosen,
        },
      });
    });
  }

  async getKrsByMahasiswa(nim: string) {
    return this.prisma.krs.findMany({
      where: { nim },
      include: {
        jadwal: {
          include: { mataKuliah: true, dosen: { include: { user: true } } },
        },
      },
    });
  }

  async getMonitoringKrs() {
    const [totalAktif, mahasiswaKrs, rekapStatus] = await Promise.all([
      this.prisma.mahasiswa.count({ where: { statusAkademik: 'AKTIF' } }),
      this.prisma.mahasiswa.findMany({
        where: { statusAkademik: 'AKTIF' },
        select: {
          nim: true,
          angkatan: true,
          user: { select: { namaLengkap: true, email: true } },
          krs: {
            select: { id: true, statusApproval: true, jadwalId: true },
            orderBy: { id: 'desc' },
            take: 1,
          },
        },
        orderBy: { angkatan: 'desc' },
      }),
      this.prisma.krs.groupBy({
        by: ['statusApproval'],
        _count: { id: true },
      }),
    ]);

    const sudahIsi = mahasiswaKrs.filter(m => m.krs.length > 0).length;
    const belumIsi = totalAktif - sudahIsi;
    const pending = rekapStatus.find(r => r.statusApproval === 'PENDING')?._count.id ?? 0;
    const disetujui = rekapStatus.find(r => r.statusApproval === 'DISETUJUI')?._count.id ?? 0;

    const daftarMahasiswa = mahasiswaKrs.map(m => {
      const lastKrs = m.krs[0];
      const statusKrs = !lastKrs ? 'BELUM_ISI' : lastKrs.statusApproval;
      return {
        nim: m.nim,
        namaLengkap: m.user.namaLengkap,
        email: m.user.email,
        angkatan: m.angkatan,
        statusKrs,
        jumlahKrs: m.krs.length,
      };
    });

    return {
      summary: {
        totalAktif,
        sudahIsi,
        belumIsi,
        pending,
        disetujui,
        completionRate: totalAktif > 0 ? Math.round((sudahIsi / totalAktif) * 100) : 0,
      },
      daftarMahasiswa,
    };
  }
}
