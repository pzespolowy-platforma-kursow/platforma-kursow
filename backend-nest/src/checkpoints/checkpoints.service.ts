// checkpoints.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CheckpointsService {
  constructor(private prisma: PrismaService) {}

  async saveProgress(userId: number, courseId: number, page: number) {
    // 1️⃣ знайти userscourses
    const userCourse = await this.prisma.userscourses.findUnique({
      where: {
        userid_courseid: {
          userid: userId,
          courseid: courseId,
        },
      },
    });

    if (!userCourse) {
      throw new NotFoundException('User is not enrolled in this course');
    }

    // 2️⃣ чи є checkpoint
    const existing = await this.prisma.checkpoints.findFirst({
      where: {
        user_course_id: userCourse.uniqueid,
      },
    });

    // 3️⃣ update або create
    if (existing) {
      return this.prisma.checkpoints.update({
        where: { uniqueid: existing.uniqueid },
        data: { points: page },
      });
    }

    return this.prisma.checkpoints.create({
      data: {
        user_course_id: userCourse.uniqueid,
        points: page,
      },
    });
  }
}
