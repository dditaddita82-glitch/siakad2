import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SemesterTipe } from '../generated/prisma/client';
import { FirebaseService } from '../pengumuman/firebase.service';

@Injectable()
export class PembayaranService {
  constructor(
    private prisma: PrismaService,
    private firebaseService: FirebaseService,
  ) {}

  // ── MAHASISWA ──────────────────────────────────────────────────────────────

  async getTagihanAktif(nim: string) {
    const tagihan = await this.prisma.tagihanPembayaran.findMany({
      where: { nim, statusBayar: { in: ['BELUM_DIBAYAR', 'KEDALUWARSA'] } },
      orderBy: { createdAt: 'desc' },
    });
    if (!tagihan.length) {
      return { message: 'Tidak ada tagihan aktif', tagihan: [] };
    }
    return { tagihan };
  }

  async requestVirtualAccount(nim: string, tagihanId: number): Promise<{ vaNumber: string; nominal: number }> {
    const tagihan = await this.prisma.tagihanPembayaran.findFirst({
      where: { id: tagihanId, nim },
    });
    if (!tagihan) throw new NotFoundException('Tagihan tidak ditemukan');

    // ── PAYMENT GATEWAY PLACEHOLDER ──────────────────────────────────────────
    // TODO: Ganti implementasi ini dengan Midtrans / Xendit sesuai kebutuhan
    // ─────────────────────────────────────────────────────────────────────────
    const vaNumber = tagihan.vaNumber || `VAB${String(tagihanId).padStart(10, '0')}`;

    const updated = await this.prisma.tagihanPembayaran.update({
      where: { id: tagihanId },
      data: { vaNumber },
    });

    return { vaNumber: updated.vaNumber, nominal: Number(updated.nominal) };
  }

  // ── ADMIN / KEUANGAN ───────────────────────────────────────────────────────

  async getRekapTagihan(angkatan?: number, semesterTipe?: SemesterTipe) {
    const where: any = {};
    if (semesterTipe) where.semesterTipe = semesterTipe;
    if (angkatan) where.mahasiswa = { angkatan };

    const tagihans = await this.prisma.tagihanPembayaran.findMany({
      where,
      include: {
        mahasiswa: { include: { user: { select: { namaLengkap: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const summary = {
      total: tagihans.length,
      lunas: tagihans.filter(t => t.statusBayar === 'LUNAS').length,
      belumBayar: tagihans.filter(t => t.statusBayar === 'BELUM_DIBAYAR').length,
      kedaluwarsa: tagihans.filter(t => t.statusBayar === 'KEDALUWARSA').length,
    };

    return { summary, tagihans };
  }

  // Webhook callback dari Payment Gateway — mengubah status menjadi LUNAS
  async handleWebhookCallback(payload: Record<string, any>): Promise<void> {
    const vaNumber = payload.va_number || payload.external_id;
    if (!vaNumber) return;

    const tagihan = await this.prisma.tagihanPembayaran.findFirst({
      where: { vaNumber },
    });
    if (!tagihan || tagihan.statusBayar === 'LUNAS') return;

    await this.prisma.tagihanPembayaran.update({
      where: { id: tagihan.id },
      data: { statusBayar: 'LUNAS', waktuBayar: new Date() },
    });

    // Send push notification
    const studentUser = await this.prisma.user.findFirst({
      where: { mahasiswa: { nim: tagihan.nim } },
      select: { fcmToken: true },
    });
    if (studentUser?.fcmToken) {
      this.firebaseService.sendToToken(
        studentUser.fcmToken,
        'Pembayaran Sukses',
        `Tagihan UKT Anda sebesar Rp ${Number(tagihan.nominal).toLocaleString('id-ID')} telah sukses diverifikasi (Lunas). Menu KRS Anda telah dibuka!`,
        { tagihanId: String(tagihan.id), type: 'PEMBAYARAN' }
      ).catch(() => {});
    }
  }

  // Admin: buat tagihan manual
  async createTagihan(nim: string, data: {
    jenisTagihan: string; nominal: number;
    tahunAkademik: string; semesterTipe: SemesterTipe;
  }) {
    const vaNumber = `VA${nim}${Date.now()}`;
    const tagihan = await this.prisma.tagihanPembayaran.create({
      data: { nim, vaNumber, ...data },
    });

    // Send push notification
    const studentUser = await this.prisma.user.findFirst({
      where: { mahasiswa: { nim } },
      select: { fcmToken: true },
    });
    if (studentUser?.fcmToken) {
      this.firebaseService.sendToToken(
        studentUser.fcmToken,
        'Tagihan Baru Diterbitkan',
        `Tagihan ${data.jenisTagihan} semester ${data.semesterTipe} sebesar Rp ${Number(data.nominal).toLocaleString('id-ID')} telah diterbitkan.`,
        { tagihanId: String(tagihan.id), type: 'TAGIHAN' }
      ).catch(() => {});
    }

    return tagihan;
  }

  async simulasiBayar(tagihanId: number) {
    const tagihan = await this.prisma.tagihanPembayaran.findUnique({
      where: { id: tagihanId },
    });
    if (!tagihan) throw new NotFoundException('Tagihan tidak ditemukan');
    if (tagihan.statusBayar === 'LUNAS') {
      return tagihan;
    }

    const updated = await this.prisma.tagihanPembayaran.update({
      where: { id: tagihanId },
      data: {
        statusBayar: 'LUNAS',
        waktuBayar: new Date(),
      },
    });

    // Send push notification
    const studentUser = await this.prisma.user.findFirst({
      where: { mahasiswa: { nim: tagihan.nim } },
      select: { fcmToken: true },
    });
    if (studentUser?.fcmToken) {
      this.firebaseService.sendToToken(
        studentUser.fcmToken,
        'Pembayaran Sukses',
        `Tagihan UKT Anda sebesar Rp ${Number(tagihan.nominal).toLocaleString('id-ID')} telah sukses diverifikasi (Lunas). Menu KRS Anda telah dibuka!`,
        { tagihanId: String(tagihanId), type: 'PEMBAYARAN' }
      ).catch(() => {});
    }

    return updated;
  }
}
