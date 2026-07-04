import { IsString, IsOptional, IsEmail, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ example: 'ahmad@gmail.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '081234567890', required: false })
  @IsOptional()
  @IsString()
  telepon?: string;

  @ApiProperty({ example: 'Jakarta', required: false })
  @IsOptional()
  @IsString()
  tempatLahir?: string;

  @ApiProperty({ example: '2002-04-12T00:00:00.000Z', required: false })
  @IsOptional()
  @IsDateString()
  tanggalLahir?: string;

  @ApiProperty({ example: 'Laki-laki', required: false })
  @IsOptional()
  @IsString()
  jenisKelamin?: string;

  @ApiProperty({ example: 'Islam', required: false })
  @IsOptional()
  @IsString()
  agama?: string;
}
