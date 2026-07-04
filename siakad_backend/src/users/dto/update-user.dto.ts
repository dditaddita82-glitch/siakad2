import { IsString, IsEmail, IsEnum, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: 'Username unik (NIM untuk mahasiswa, NIDN untuk dosen, username bebas untuk admin)', example: '202401001' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({ description: 'Password baru pengguna (akan di-hash bcrypt)', example: 'NewPassword123!' })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiPropertyOptional({ enum: Role, description: 'Peran pengguna dalam sistem' })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ description: 'Nama lengkap pengguna', example: 'Ahmad Budi Santoso' })
  @IsOptional()
  @IsString()
  namaLengkap?: string;

  @ApiPropertyOptional({ description: 'Alamat email unik', example: 'ahmad.budi@university.ac.id' })
  @IsOptional()
  @IsEmail()
  email?: string;

  // ── Kolom khusus MAHASISWA ──────────────────────────────────────────────────

  @ApiPropertyOptional({ description: '[MAHASISWA] Tahun angkatan mahasiswa', example: 2024 })
  @IsOptional()
  @IsInt()
  @Min(2000)
  @Max(2100)
  angkatan?: number;

  @ApiPropertyOptional({ description: '[MAHASISWA] NIDN dosen wali yang bertanggung jawab', example: '0123456789' })
  @IsOptional()
  @IsString()
  dosenWaliId?: string;

  // ── Kolom khusus DOSEN ──────────────────────────────────────────────────────

  @ApiPropertyOptional({ description: '[DOSEN] Spesialisasi / bidang keahlian dosen', example: 'Kecerdasan Buatan dan Pemelajaran Mesin' })
  @IsOptional()
  @IsString()
  spesialisasi?: string;
}
