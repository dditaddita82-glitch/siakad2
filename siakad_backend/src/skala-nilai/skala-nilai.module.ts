import { Module } from '@nestjs/common';
import { SkalaNilaiController } from './skala-nilai.controller';
import { SkalaNilaiService } from './skala-nilai.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SkalaNilaiController],
  providers: [SkalaNilaiService],
  exports: [SkalaNilaiService],
})
export class SkalaNilaiModule {}
