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
    const material = await this.prisma.coursematerials.findUnique({
      where: { uniqueid: materialId },
    });

    if (!material) throw new NotFoundException();

    const userCourse = await this.prisma.userscourses.findUnique({
      where: {
        userid_courseid: {
          userid: userId,
          courseid: material.courseid,
        },
      },
      include: { checkpoints: true },
    });

    if (!userCourse) throw new ForbiddenException();

    const checkpoint = userCourse.checkpoints[0];

    if (material.uniqueid <= checkpoint.points) {
      return { success: true, alreadyCompleted: true };
    }

    if (material.uniqueid === checkpoint.points + 1) {
      await this.prisma.checkpoints.update({
        where: { uniqueid: checkpoint.uniqueid },
        data: { points: { increment: 1 } },
      });
      return { success: true, newlyCompleted: true };
    }

    throw new ForbiddenException('Material locked');
  }
}
