import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SkalaNilaiService } from './skala-nilai.service';
import { CreateSkalaNilaiDto, UpdateSkalaNilaiDto } from './dto/skala-nilai.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../generated/prisma/client';

@ApiTags('Skala Nilai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class SkalaNilaiController {
  constructor(private readonly service: SkalaNilaiService) {}

  @Get('admin/skala-nilai')
  @ApiOperation({ summary: 'List semua skala nilai' })
  async findAll() {
    return { message: 'Daftar skala nilai', data: await this.service.findAll() };
  }

  @Get('admin/skala-nilai/:id')
  @ApiOperation({ summary: 'Detail skala nilai' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return { message: 'Detail skala nilai', data: await this.service.findOne(id) };
  }

  @Post('admin/skala-nilai')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Buat skala nilai baru (Admin)' })
  async create(@Body() dto: CreateSkalaNilaiDto) {
    return { message: 'Skala nilai berhasil dibuat', data: await this.service.create(dto) };
  }

  @Put('admin/skala-nilai/:id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update skala nilai (Admin)' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSkalaNilaiDto) {
    return { message: 'Skala nilai berhasil diupdate', data: await this.service.update(id, dto) };
  }

  @Delete('admin/skala-nilai/:id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Hapus skala nilai (Admin)' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { message: 'Skala nilai berhasil dihapus', data: null };
  }
}
