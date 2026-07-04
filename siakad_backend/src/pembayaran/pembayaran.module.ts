import { Module } from '@nestjs/common';
import { PembayaranController } from './pembayaran.controller';
import { PembayaranService } from './pembayaran.service';
import { PengumumanModule } from '../pengumuman/pengumuman.module';

@Module({
  imports: [PengumumanModule],
  controllers: [PembayaranController],
  providers: [PembayaranService],
  exports: [PembayaranService],
})
export class PembayaranModule {}
