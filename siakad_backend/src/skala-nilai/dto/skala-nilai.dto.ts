import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max, MaxLength } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSkalaNilaiDto {
  @ApiProperty({ example: 'A', description: 'Huruf nilai (max 2 karakter)' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(2)
  nilaiHuruf: string;

  @ApiProperty({ example: 4.00, description: 'Bobot IPK (0.00 - 4.00)' })
  @IsNumber()
  @Min(0)
  @Max(4)
  @Type(() => Number)
  bobotIndeks: number;

  @ApiProperty({ example: 85.00, description: 'Nilai minimal (0.00 - 100.00)' })
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  nilaiMinimal: number;

  @ApiProperty({ example: 100.00, description: 'Nilai maksimal (0.00 - 100.00)' })
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  nilaiMaksimal: number;

  @ApiProperty({ example: 'Sangat Baik', required: false })
  @IsOptional()
  @IsString()
  keterangan?: string;
}

export class UpdateSkalaNilaiDto extends PartialType(CreateSkalaNilaiDto) {}
