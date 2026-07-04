import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../generated/prisma/client';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Ambil daftar semua pengguna (tanpa password)' })
  async getAllUsers() {
    return {
      message: 'Daftar pengguna berhasil diambil',
      data: await this.usersService.getAllUsers(),
    };
  }

  @Get('dosen')
  @ApiOperation({ summary: 'Ambil daftar semua dosen (untuk dropdown dosen wali)' })
  async getAllDosen() {
    return {
      message: 'Daftar dosen berhasil diambil',
      data: await this.usersService.getAllDosen(),
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Buat pengguna baru (Mahasiswa, Dosen, Admin, atau Keuangan)' })
  async createUser(@Body() dto: CreateUserDto) {
    return {
      message: 'Pengguna berhasil dibuat',
      data: await this.usersService.createUser(dto),
    };
  }

  @Post('profile-picture')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Unggah foto profil pengguna ke Cloudinary' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  async uploadProfilePicture(
    @GetUser('id') userId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return {
      message: 'Foto profil berhasil diunggah',
      data: await this.usersService.uploadProfilePicture(userId, file),
    };
  }

  @Post('fcm-token')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update Firebase FCM Token untuk user yang login' })
  async updateFcmToken(
    @GetUser('id') userId: number,
    @Body() body: { fcmToken: string },
  ) {
    return {
      message: 'FCM Token berhasil diperbarui',
      data: await this.usersService.updateFcmToken(userId, body.fcmToken),
    };
  }

  @Put('profile')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update data profil mahasiswa/dosen yang sedang login' })
  async updateProfile(
    @GetUser('id') userId: number,
    @Body() dto: UpdateProfileDto,
  ) {
    return {
      message: 'Profil berhasil diperbarui',
      data: await this.usersService.updateProfile(userId, dto),
    };
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update data pengguna oleh Admin (Admin only)' })
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    return {
      message: 'Pengguna berhasil diperbarui',
      data: await this.usersService.updateUser(id, dto),
    };
  }
}
