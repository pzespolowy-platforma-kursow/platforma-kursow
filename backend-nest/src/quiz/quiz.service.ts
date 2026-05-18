import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { GetQuizDto } from './dto/get-quiz.dto';

@Injectable()
export class QuizService {
    constructor(private prisma: PrismaService) {}

    // materialId is always coursematerials.uniqueid
    private async verifyCanEditMaterial(materialId: number, userId: number) {
        const count = await this.prisma.courses.count({
            where: {
                author: userId,
                coursematerials: { some: { uniqueid: materialId } },
            },
        });
        if (count === 0) throw new ForbiddenException('User does not have edit access to this course');
    }

    // Ensures a materialpages row exists for this coursematerial (needed for the Quiz FK)
    private async getOrCreatePage(materialId: number) {
        const existing = await this.prisma.materialpages.findFirst({
            where: { materialid: materialId },
        });
        if (existing) return existing;
        return this.prisma.materialpages.create({
            data: { materialid: materialId, page_number: 1, content: {} },
        });
    }

    // Finds quiz via materialpages.materialid = coursematerials.uniqueid
    private async findQuizByMaterialId(materialId: number) {
        const quiz = await this.prisma.quiz.findFirst({
            where: { parentMaterialId: materialId },
            include: { questions: { include: { answers: true } } },
        });
        if (!quiz) throw new NotFoundException('Quiz not found for this material');
        return quiz;
    }

    // Resolves the course from a quiz id, used for access checks
    private async getCourseForQuiz(quizId: number) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: {
                parentMaterial: {
                    include: { coursematerials: { include: { courses: true } } },
                },
            },
        });
        if (!quiz) throw new NotFoundException('Quiz not found');
        return quiz.parentMaterial.coursematerials.courses;
    }

    private async verifyUserCanAccessQuiz(quizId: number, userId: number) {
        const course = await this.getCourseForQuiz(quizId);
        if (course.access === 'public' || course.author === userId) return;
        const count = await this.prisma.userscourses.count({
            where: { userid: userId, courseid: course.id },
        });
        if (count === 0) throw new ForbiddenException('User does not have access to this quiz');
    }

    private async verifyUserCanEditQuiz(quizId: number, userId: number) {
        const course = await this.getCourseForQuiz(quizId);
        if (course.author !== userId) throw new ForbiddenException('User does not have edit access to this quiz');
    }

    private mapToGetQuizDto(quiz: any): GetQuizDto {
        return {
            id: quiz.id,
            minimumPointsRequired: quiz.minimumPointsRequired,
            minimumPercentageRequired: quiz.minimumPercentageRequired,
            isPercentageMode: quiz.isPercentageMode,
            questions: quiz.questions.map((q: any) => ({
                id: q.id,
                text: q.text,
                awardedPoints: q.awardedPoints,
                isMultipleChoice: q.isMultipleChoice,
                multipleChoiceAwardPartiallyCorrect: q.multipleChoiceAwardPartiallyCorrect,
                answers: q.answers.map((a: any) => ({
                    id: a.id,
                    text: a.text,
                    isCorrect: a.isCorrect,
                })),
            })),
        };
    }

    async createQuiz(materialId: number, data: CreateQuizDto, userId: number) {
        await this.verifyCanEditMaterial(materialId, userId);

        const page = await this.getOrCreatePage(materialId);

        const existing = await this.prisma.quiz.findUnique({ where: { parentMaterialId: page.uniqueid } });
        if (existing) throw new ForbiddenException('Quiz already exists for this material');

        const quiz = await this.prisma.quiz.create({
            data: {
                parentMaterialId: page.uniqueid,
                minimumPointsRequired: data.minimumPointsRequired,
                minimumPercentageRequired: data.minimumPercentageRequired ?? 100,
                isPercentageMode: data.isPercentageMode ?? false,
                questions: {
                    create: data.questions.map(q => ({
                        text: q.text ?? '',
                        awardedPoints: q.awardedPoints,
                        isMultipleChoice: q.isMultipleChoice ?? false,
                        multipleChoiceAwardPartiallyCorrect: q.multipleChoiceAwardPartiallyCorrect ?? false,
                        answers: { create: q.answers },
                    })),
                },
            },
            include: { questions: { include: { answers: true } } },
        });

        return this.mapToGetQuizDto(quiz);
    }

    async getQuiz(quizId: number, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanAccessQuiz(quizId, userId);
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: { include: { answers: true } } },
        });
        if (!quiz) throw new NotFoundException('Quiz not found');
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizForAdmin(quizId: number, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanEditQuiz(quizId, userId);
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: { include: { answers: true } } },
        });
        if (!quiz) throw new NotFoundException('Quiz not found');
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialIdForUser(materialId: number, userId: number): Promise<GetQuizDto> {
        const quiz = await this.findQuizByMaterialId(materialId);
        await this.verifyUserCanAccessQuiz(quiz.id, userId);
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialIdForAdmin(materialId: number, userId: number): Promise<GetQuizDto> {
        await this.verifyCanEditMaterial(materialId, userId);
        const quiz = await this.findQuizByMaterialId(materialId);
        return this.mapToGetQuizDto(quiz);
    }

    async updateQuiz(quizId: number, quizData: UpdateQuizDto, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanEditQuiz(quizId, userId);
        const quiz = await this.prisma.quiz.update({
            where: { id: quizId },
            data: {
                minimumPointsRequired: quizData.minimumPointsRequired,
                minimumPercentageRequired: quizData.minimumPercentageRequired,
                isPercentageMode: quizData.isPercentageMode,
            },
            include: { questions: { include: { answers: true } } },
        });
        return this.mapToGetQuizDto(quiz);
    }

    async deleteQuiz(quizId: number, userId: number): Promise<void> {
        await this.verifyUserCanEditQuiz(quizId, userId);
        await this.prisma.quiz.delete({ where: { id: quizId } });
    }
}
