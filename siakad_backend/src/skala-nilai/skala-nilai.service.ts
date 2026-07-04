import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSkalaNilaiDto, UpdateSkalaNilaiDto } from './dto/skala-nilai.dto';

@Injectable()
export class SkalaNilaiService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.skalaNilai.findMany({
      orderBy: { nilaiMinimal: 'desc' },
    });
  }

  async findOne(id: number) {
    const skala = await this.prisma.skalaNilai.findUnique({ where: { id } });
    if (!skala) throw new NotFoundException(`Skala nilai #${id} tidak ditemukan`);
    return skala;
  }

  async create(dto: CreateSkalaNilaiDto) {
    if (dto.nilaiMinimal >= dto.nilaiMaksimal) {
      throw new BadRequestException('Nilai minimal harus lebih kecil dari nilai maksimal');
    }
    const existing = await this.prisma.skalaNilai.findUnique({ where: { nilaiHuruf: dto.nilaiHuruf } });
    if (existing) throw new ConflictException(`Huruf nilai '${dto.nilaiHuruf}' sudah ada`);
    await this.checkOverlap(dto.nilaiMinimal, dto.nilaiMaksimal);
    return this.prisma.skalaNilai.create({
      data: {
        nilaiHuruf: dto.nilaiHuruf,
        bobotIndeks: dto.bobotIndeks,
        nilaiMinimal: dto.nilaiMinimal,
        nilaiMaksimal: dto.nilaiMaksimal,
        keterangan: dto.keterangan,
      },
    });
  }

  async update(id: number, dto: UpdateSkalaNilaiDto) {
    await this.findOne(id);
    if (dto.nilaiMinimal !== undefined && dto.nilaiMaksimal !== undefined) {
      if (dto.nilaiMinimal >= dto.nilaiMaksimal) {
        throw new BadRequestException('Nilai minimal harus lebih kecil dari nilai maksimal');
      }
      await this.checkOverlap(dto.nilaiMinimal, dto.nilaiMaksimal, id);
    }
    return this.prisma.skalaNilai.update({
      where: { id },
      data: {
        ...(dto.nilaiHuruf && { nilaiHuruf: dto.nilaiHuruf }),
        ...(dto.bobotIndeks !== undefined && { bobotIndeks: dto.bobotIndeks }),
        ...(dto.nilaiMinimal !== undefined && { nilaiMinimal: dto.nilaiMinimal }),
        ...(dto.nilaiMaksimal !== undefined && { nilaiMaksimal: dto.nilaiMaksimal }),
        ...(dto.keterangan !== undefined && { keterangan: dto.keterangan }),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.skalaNilai.delete({ where: { id } });
  }

  private async checkOverlap(min: number, max: number, excludeId?: number) {
    const existing = await this.prisma.skalaNilai.findFirst({
      where: {
        AND: [
          excludeId ? { id: { not: excludeId } } : {},
          {
            OR: [
              { AND: [{ nilaiMinimal: { lte: min } }, { nilaiMaksimal: { gte: min } }] },
              { AND: [{ nilaiMinimal: { lte: max } }, { nilaiMaksimal: { gte: max } }] },
              { AND: [{ nilaiMinimal: { gte: min } }, { nilaiMaksimal: { lte: max } }] },
            ],
          },
        ],
      },
    });
    if (existing) {
      throw new BadRequestException(
        `Rentang nilai bertabrakan dengan skala '${existing.nilaiHuruf}' (${existing.nilaiMinimal} - ${existing.nilaiMaksimal})`,
      );
    }
  }
}
