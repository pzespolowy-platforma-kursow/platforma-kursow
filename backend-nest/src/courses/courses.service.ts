import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateMaterialDto } from './dto/create-material.dto';

@Injectable()
export class CoursesService {
    constructor(private prisma: PrismaService) { }

    // GET /courses
    findPublic() {
        return this.prisma.courses.findMany({
            where: {
                access: 'public',
            },
            select: {
                id: true,
                name: true,
                access: true,
                created_at: true,
                author: true,
            },
        });
    }

    getMyCourses(userId: number) {
        return this.prisma.courses.findMany({
            where: {
                userscourses: {
                    some: { userid: userId },
                },
            },
        });
    }


    // GET /courses/:id
    findOne(id: number) {
        return this.prisma.courses.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                access: true,
                created_at: true,
                author: true,
            },
        });
    }

    // POST /courses
    create(data: CreateCourseDto, authorId: number) {
        return this.prisma.courses.create({
            data: {
                name: data.name,
                access: data.access,
                users: {
                    connect: { id: authorId },
                }
            },
        });
    }

    async enroll(userId: number, courseId: number) {
        return this.prisma.userscourses.create({
            data: {
                userid: userId,
                courseid: courseId,
                // checkpoints НЕ створюємо тут
            },
        });
    }

    async getCourseContent(courseId: number, userId?: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        // 🔓 public → всі
        if (course.access === 'public') {
            return this.getMaterialss(courseId);
        }

        // 🔒 hidden → тільки автор
        if (course.access === 'hidden') {
            if (course.author !== userId) {
                throw new ForbiddenException();
            }
            return this.getMaterialss(courseId);
        }

        // 🟡 partial → тільки записані
        if (course.access === 'partial') {
            if (!userId) {
                throw new UnauthorizedException();
            }

            const enrolled = await this.prisma.userscourses.findUnique({
                where: {
                    userid_courseid: {
                        userid: userId,
                        courseid: courseId,
                    },
                },
            });

            if (!enrolled) {
                throw new ForbiddenException();
            }

            return this.getMaterialss(courseId);
        }
    }

    private getMaterialss(courseId: number) {
        return this.prisma.coursematerials.findMany({
            where: { courseid: courseId },
            orderBy: { created_at: 'asc' },
        });
    }

    async addCourseContent(
        courseId: number,
        userId: number,
        dto: CreateMaterialDto,
    ) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course || course.author !== userId) {
            throw new ForbiddenException();
        }

        return this.prisma.coursematerials.create({
            data: {
                courseid: courseId,
                name: dto.name,
                type: dto.type,
                content: dto.content,
            },
        });
    }

    // courses.service.ts
    async getMaterials(courseId: number, userId: number) {
        const course = await this.prisma.courses.findUnique({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        // 🟢 PUBLIC → всі матеріали
        if (course.access === 'public') {
            return this.prisma.coursematerials.findMany({
                where: { courseid: courseId },
                orderBy: { uniqueid: 'asc' },
            });
        }

        // 🔒 PARTIAL → дивимось прогрес
        const userCourse = await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: userId,
                    courseid: courseId,
                },
            },
        });

        if (!userCourse) {
            throw new ForbiddenException('Not enrolled');
        }

        const checkpoint = await this.prisma.checkpoints.findFirst({
            where: { user_course_id: userCourse.uniqueid },
        });

        const progress = checkpoint?.points ?? 0;

        return this.prisma.coursematerials.findMany({
            where: {
                courseid: courseId,
                uniqueid: { lte: progress },
            },
            orderBy: { uniqueid: 'asc' },
        });
    }

    // oznacz materiał jako ukończony (przeniesiona logika z MaterialsService)
    async completeMaterialInCourse(
        courseId: number,
        materialUniqueId: number,
        userId: number,
    ) {
        const material = await this.prisma.coursematerials.findUnique({
            where: { uniqueid: materialUniqueId },
        });

        if (!material || material.courseid !== courseId) throw new NotFoundException();

        const userCourse = await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: userId,
                    courseid: courseId,
                },
            },
            include: { checkpoints: true },
        });

        if (!userCourse) throw new ForbiddenException();

        const checkpoint = userCourse.checkpoints[0];

        // jeśli materiał już został ukończony wcześniej — zwracamy sukces bez zmiany
        if (material.uniqueid <= checkpoint.points) {
            return { success: true, alreadyCompleted: true };
        }

        // jeśli to następny odblokowany materiał — inkrementujemy punkty
        if (material.uniqueid === checkpoint.points + 1) {
            await this.prisma.checkpoints.update({
                where: { uniqueid: checkpoint.uniqueid },
                data: { points: { increment: 1 } },
            });
            return { success: true, newlyCompleted: true };
        }

        // w przeciwnym razie materiał jest zablokowany
        throw new ForbiddenException('Material locked');
    }

    // zwraca procent ukończenia kursu dla użytkownika
    async getMaterialsPercantage(courseId: number, userId: number) {
        const course = await this.prisma.courses.findUnique({ where: { id: courseId } });
        if (!course) throw new NotFoundException('Course not found');

        const total = await this.prisma.coursematerials.count({ where: { courseid: courseId } });

        // autor ma 100%
        if (course.author === userId) {
            return { percentage: total === 0 ? 0 : 100, points: total, total };
        }

        const userCourse = await this.prisma.userscourses.findUnique({
            where: {
                userid_courseid: {
                    userid: userId,
                    courseid: courseId,
                },
            },
            include: { checkpoints: true },
        });

        if (!userCourse) throw new ForbiddenException('Not enrolled');

        const checkpoint = userCourse.checkpoints[0];
        const rawPoints = checkpoint?.points ?? 0;

        // points powinny reprezentować liczbę ukończonych materiałów;
        // zabezpieczamy przypadki gdy wartość w DB jest większa niż total
        const points = Math.min(rawPoints, total);

        const percentage = total === 0 ? 0 : Math.min(100, Math.round((points / total) * 100));

        return { percentage, points, total };
    }

    // zwraca kursy, których autorem jest podany użytkownik
    getAuthoredCourses(userId: number) {
        return this.prisma.courses.findMany({
            where: { author: userId },
            select: {
                id: true,
                name: true,
                access: true,
                created_at: true,
                author: true,
            },
            orderBy: { created_at: 'desc' },
        });
    }


}
