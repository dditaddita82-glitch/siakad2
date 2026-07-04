import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '../generated/prisma/client';
import { CloudinaryService } from '../pengumuman/cloudinary.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      omit: { password: true },
      include: {
        mahasiswa: true,
        dosen: true,
      },
    });
    return users;
  }

  /** Dapatkan semua dosen (untuk dropdown dosen wali di form tambah mahasiswa) */
  async getAllDosen() {
    return this.prisma.dosen.findMany({
      include: {
        user: {
          select: { id: true, namaLengkap: true, email: true },
        },
      },
      orderBy: { user: { namaLengkap: 'asc' } },
    });
  }

  async createUser(dto: CreateUserDto) {
    const { username, password, email, namaLengkap, role, angkatan, dosenWaliId, spesialisasi } = dto;

    // Validasi role-specific required fields
    if (role === 'MAHASISWA' && !angkatan) {
      throw new BadRequestException('Field angkatan wajib diisi untuk peran MAHASISWA');
    }

    // Cek duplikasi username/email
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Username atau email sudah digunakan');
    }

    // Cek dosenWaliId valid jika diberikan
    if (dosenWaliId) {
      const dosen = await this.prisma.dosen.findUnique({ where: { nidn: dosenWaliId } });
      if (!dosen) {
        throw new BadRequestException(`Dosen wali dengan NIDN '${dosenWaliId}' tidak ditemukan`);
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Buat user utama
    const user = await this.prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        email,
        namaLengkap,
        role: role as Role,
      },
    });

    // Buat record relasi berdasarkan role
    if (role === 'MAHASISWA') {
      await this.prisma.mahasiswa.create({
        data: {
          nim: username,
          userId: user.id,
          angkatan: angkatan!,
          dosenWaliId: dosenWaliId ?? null,
        },
      });
    } else if (role === 'DOSEN') {
      await this.prisma.dosen.create({
        data: {
          nidn: username,
          userId: user.id,
          spesialisasi: spesialisasi ?? null,
        },
      });
    }

    const { password: _, ...result } = user;
    return result;
  }

  async uploadProfilePicture(userId: number, file: Express.Multer.File) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    // Hapus gambar lama dari Cloudinary jika ada
    if (user.fotoProfil) {
      await this.cloudinary.deleteFile(user.fotoProfil);
    }

    const fotoUrl = await this.cloudinary.uploadFile(
      file.buffer,
      file.originalname,
      'siakad/profile',
    );

    return this.prisma.user.update({
      where: { id: userId },
      data: { fotoProfil: fotoUrl },
      omit: { password: true },
    });
  }

  async updateFcmToken(userId: number, fcmToken: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { fcmToken },
      omit: { password: true },
    });
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { mahasiswa: true, dosen: true },
    });

    if (!user) throw new NotFoundException('User tidak ditemukan');

    return this.prisma.$transaction(async (tx) => {
      // 1. Update field di tabel `User` (email)
      if (dto.email && dto.email !== user.email) {
        const emailDup = await tx.user.findUnique({ where: { email: dto.email } });
        if (emailDup) throw new ConflictException('Email sudah digunakan');
        await tx.user.update({
          where: { id: userId },
          data: { email: dto.email },
        });
      }

      // 2. Update field di tabel `Mahasiswa` jika user adalah MAHASISWA
      if (user.role === 'MAHASISWA' && user.mahasiswa) {
        await tx.mahasiswa.update({
          where: { userId },
          data: {
            telepon: dto.telepon,
            tempatLahir: dto.tempatLahir,
            tanggalLahir: dto.tanggalLahir ? new Date(dto.tanggalLahir) : undefined,
            jenisKelamin: dto.jenisKelamin,
            agama: dto.agama,
          },
        });
      }

      // Kembalikan user data terbaru
      return tx.user.findUnique({
        where: { id: userId },
        omit: { password: true },
        include: { mahasiswa: true, dosen: true },
      });
    });
  }

  async updateUser(userId: number, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { mahasiswa: true, dosen: true },
    });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');

    // Cek duplikasi email/username
    if (dto.email && dto.email !== user.email) {
      const emailDup = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (emailDup) throw new ConflictException('Email sudah digunakan');
    }
    if (dto.username && dto.username !== user.username) {
      const usernameDup = await this.prisma.user.findUnique({ where: { username: dto.username } });
      if (usernameDup) throw new ConflictException('Username sudah digunakan');
    }

    const dataToUpdate: any = {};
    if (dto.username) dataToUpdate.username = dto.username;
    if (dto.email) dataToUpdate.email = dto.email;
    if (dto.namaLengkap) dataToUpdate.namaLengkap = dto.namaLengkap;
    if (dto.role) dataToUpdate.role = dto.role;
    if (dto.password) {
      dataToUpdate.password = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Update User
      await tx.user.update({
        where: { id: userId },
        data: dataToUpdate,
      });

      // 2. Update role-specific table
      const currentRole = dto.role || user.role;
      if (currentRole === 'MAHASISWA') {
        const nim = dto.username || user.username;
        // Upsert mahasiswa record
        await tx.mahasiswa.upsert({
          where: { userId },
          create: {
            nim,
            userId,
            angkatan: dto.angkatan ?? 2024,
            dosenWaliId: dto.dosenWaliId ?? null,
          },
          update: {
            nim,
            ...(dto.angkatan !== undefined && { angkatan: dto.angkatan }),
            ...(dto.dosenWaliId !== undefined && { dosenWaliId: dto.dosenWaliId }),
          },
        });
        // Hapus record dosen jika ada perpindahan role
        await tx.dosen.deleteMany({ where: { userId } });
      } else if (currentRole === 'DOSEN') {
        const nidn = dto.username || user.username;
        // Upsert dosen record
        await tx.dosen.upsert({
          where: { userId },
          create: {
            nidn,
            userId,
            spesialisasi: dto.spesialisasi ?? null,
          },
          update: {
            nidn,
            ...(dto.spesialisasi !== undefined && { spesialisasi: dto.spesialisasi }),
          },
        });
        // Hapus record mahasiswa jika ada perpindahan role
        await tx.mahasiswa.deleteMany({ where: { userId } });
      } else {
        // Hapus relasi spesifik jika diubah ke ADMIN/KEUANGAN
        await tx.mahasiswa.deleteMany({ where: { userId } });
        await tx.dosen.deleteMany({ where: { userId } });
      }

      return tx.user.findUnique({
        where: { id: userId },
        omit: { password: true },
        include: { mahasiswa: true, dosen: true },
      });
    });
  }
}
