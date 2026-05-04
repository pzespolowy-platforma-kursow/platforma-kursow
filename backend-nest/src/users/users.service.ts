import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { AddTokensDto } from './dto/add-tokens.dto';

@Injectable()
export class UsersService {
  addTokens(userId: any, dto: AddTokensDto) {
    return this.prisma.users.update({
      where: {
        id: userId,
      },
      data: {
        tokens: {
          increment: Number(dto.amount),  
        },
      },
    });
  }


  constructor(private prisma: PrismaService) { }

  async findAll() {
    return this.prisma.users.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        tokens: true,
        created_at: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.users.findUnique({
      where: { email },
    });
  }

  async findById(id: number) {
    return this.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        tokens: true,
        created_at: true,
      },
    });
  }

  async getMyCourses(userId: number) {
    return this.prisma.userscourses.findMany({
      where: {
        userid: userId,
      },
      include: {
        courses: true,
      },
    });
  }


  async create(data: CreateUserDto) {
    // 👉 1. Хешуємо пароль
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 👉 2. Зберігаємо hash, а не пароль
    return this.prisma.users.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        created_at: true,
      },
    });
  }

  async updateProfile(userId: number, dto: UpdateUserDto) {
    const dataToUpdate: any = {};
    if (dto.name) dataToUpdate.name = dto.name;
    if (dto.email) dataToUpdate.email = dto.email;
    if (dto.avatar !== undefined) dataToUpdate.avatar = dto.avatar;
    if (dto.password) {
      dataToUpdate.password = await bcrypt.hash(dto.password, 10);
    }
    
    try {
      return await this.prisma.users.update({
        where: { id: userId },
        data: dataToUpdate,
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          tokens: true,
          created_at: true,
        },
      });
    } catch (e) {
      if ((e as any)?.code === 'P2002') {
        throw new ConflictException('Email jest już zajęty');
      }
      throw e;
    }
  }
  async updatePasswordByEmail(email : string, password: string){
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.prisma.users.update({
        where: { email: email},
        data : {password:hashedPassword}
    })
  }

  async setResetToken(email: string, token: string, expiry: Date) {
    return this.prisma.users.update({
      where: { email },
      data: { resetToken: token, resetTokenExpiry: expiry },
    });
  }

  async findByResetToken(token: string) {
    return this.prisma.users.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });
  }

  async resetPassword(userId: number, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.users.update({
      where: { id: userId },
      data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null },
    });
  }
}
