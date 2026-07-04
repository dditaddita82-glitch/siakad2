import { IsString, IsEmail, IsEnum, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client';

export class CreateUserDto {
  @ApiProperty({ description: 'Username unik (NIM untuk mahasiswa, NIDN untuk dosen, username bebas untuk admin)', example: '202401001' })
  @IsString()
  username: string;

  @ApiProperty({ description: 'Password awal pengguna (akan di-hash bcrypt)', example: 'Password123!' })
  @IsString()
  password: string;

  @ApiProperty({ enum: Role, description: 'Peran pengguna dalam sistem' })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({ description: 'Nama lengkap pengguna', example: 'Ahmad Budi Santoso' })
  @IsString()
  namaLengkap: string;

  @ApiProperty({ description: 'Alamat email unik', example: 'ahmad.budi@university.ac.id' })
  @IsEmail()
  email: string;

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
