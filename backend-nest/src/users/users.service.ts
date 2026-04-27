import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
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
        created_at: true,
      },
    });
  }
}
