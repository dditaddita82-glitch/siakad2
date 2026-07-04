import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Role } from '../generated/prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('mahasiswa/summary')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MAHASISWA)
  @ApiOperation({ summary: 'Summary dashboard untuk Mahasiswa' })
  async getMahasiswaSummary(@GetUser('mahasiswa') mahasiswa: { nim: string }) {
    return {
      message: 'Summary dashboard mahasiswa',
      data: await this.dashboardService.getMahasiswaSummary(mahasiswa.nim),
    };
  }

  @Get('dosen/summary')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOSEN)
  @ApiOperation({ summary: 'Summary dashboard untuk Dosen' })
  async getDosenSummary(@GetUser('dosen') dosen: { nidn: string }) {
    return {
      message: 'Summary dashboard dosen',
      data: await this.dashboardService.getDosenSummary(dosen.nidn),
    };
  }
}
