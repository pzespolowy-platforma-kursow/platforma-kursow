// materials.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MaterialsService {
  constructor(private prisma: PrismaService) {}
  async completeMaterial(materialId: number, userId: number) {
    const material = await this.prisma.coursematerials.findUnique({ where: { uniqueid: materialId } });
    if (!material) throw new NotFoundException();

    const courseId = material.courseid;
    const userCourse = await this.prisma.userscourses.findUnique({ where: { userid_courseid: { userid: userId, courseid: courseId } } });
    if (!userCourse) throw new ForbiddenException();

    const whereUnique = { userscoursesid_materialid: { userscoursesid: userCourse.uniqueid, materialid: materialId } };
    const existing = await this.prisma.usersmaterialprogress.findUnique({ where: whereUnique as any });

    if (existing && existing.completed) return { success: true, alreadyCompleted: true };

    if (existing) {
      await this.prisma.usersmaterialprogress.update({ where: { uniqueid: existing.uniqueid }, data: { completed: true, completed_at: new Date() } });
    } else {
      const totalPages = await this.prisma.materialpages.count({ where: { materialid: materialId } });
      await this.prisma.usersmaterialprogress.create({ data: { userscoursesid: userCourse.uniqueid, materialid: materialId, last_page: totalPages, completed: true, completed_at: new Date() } });
    }

    const total = await this.prisma.coursematerials.count({ where: { courseid: courseId } });
    const completedCount = await this.prisma.usersmaterialprogress.count({ where: { userscoursesid: userCourse.uniqueid, completed: true } });
    const newPercentage = total === 0 ? 0 : Math.min(100, Math.round((completedCount / total) * 100));

    await this.prisma.courses.update({ where: { id: courseId }, data: { percentage: newPercentage } });

    return { success: true, newlyCompleted: true, percentage: newPercentage };
  }

  async purchaseMaterial(userId: number, materialId: number) {
    const material = await this.prisma.coursematerials.findUnique({
      where: { uniqueid: materialId },
    });

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    if (material.tokens <= 0) {
      throw new ForbiddenException('This material is not for sale.');
    }

    const user = await this.prisma.users.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.tokens < material.tokens) {
      throw new ForbiddenException('Not enough tokens.');
    }

    const existingPurchase = await this.prisma.purchasedMaterial.findUnique({
      where: { userId_materialId: { userId, materialId } },
    });

    if (existingPurchase) {
      return { success: true, alreadyPurchased: true };
    }

    await this.prisma.$transaction(async (prisma) => {
      await prisma.users.update({
        where: { id: userId },
        data: { tokens: { decrement: material.tokens } },
      });

      await prisma.purchasedMaterial.create({
        data: {
          userId,
          materialId,
        },
      });
    });

    return { success: true, newlyPurchased: true };
  }

  async checkUserAccess(userId: number | null, materialId: number): Promise<boolean> {
    const material = await this.prisma.coursematerials.findUnique({
      where: { uniqueid: materialId },
    });

    if (!material || material.tokens <= 0) {
      return true; // Not a paid material, so access is granted
    }

    if (!userId) {
      return false; // Not authenticated — no access to paid material
    }

    const purchase = await this.prisma.purchasedMaterial.findUnique({
      where: {
        userId_materialId: {
          userId,
          materialId,
        },
      },
    });

    return !!purchase;
  }
}
