import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { GetQuizDto } from './dto/get-quiz.dto';
import { CoursesService } from '../courses/courses.service';

@Injectable()
export class QuizService {
    constructor(
        private prisma: PrismaService,
        private coursesService: CoursesService,
    ) {}

    // materialId is always coursematerials.uniqueid
    private async verifyCanEditMaterial(
        materialId: number,
        pageNumber: number,
        userId: number,
    ) {
        const count = await this.prisma.courses.count({
            where: {
                author: userId,
                coursematerials: {
                    some: {
                        materialpages: {
                            some: {
                                materialid: materialId,
                                page_number: pageNumber,
                            },
                        },
                    },
                },
            },
        });
        if (count === 0)
            throw new ForbiddenException(
                'User does not have edit access to this course',
            );
    }

    // Ensures a materialpages row exists for this coursematerial (needed for the Quiz FK)
    private async createPage(materialId: number, userId: number) {
        const material = await this.prisma.coursematerials.findUniqueOrThrow({
            where: { uniqueid: materialId },
        });
        return this.coursesService.createMaterialPage(
            material.courseid,
            materialId,
            { content: {} },
            userId,
        );
    }

    // Finds quiz via materialpages.materialid = coursematerials.uniqueid
    private async findQuizByMaterialId(materialId: number, page: number) {
        const notFoundException = new NotFoundException(
            'Quiz not found for this material',
        );

        const materialPage = await this.prisma.materialpages.findFirst({
            where: { materialid: materialId, page_number: page },
            select: { uniqueid: true },
        });

        if (materialPage == null) throw notFoundException;

        const quiz = await this.prisma.quiz.findFirst({
            where: { parentMaterialId: materialPage.uniqueid },
            include: { questions: { include: { answers: true } } },
        });
        if (!quiz) throw notFoundException;
        return quiz;
    }

    // Resolves the course from a quiz id, used for access checks
    private async getCourseForQuiz(quizId: number) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: {
                parentMaterial: {
                    include: {
                        coursematerials: { include: { courses: true } },
                    },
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
        if (count === 0)
            throw new ForbiddenException(
                'User does not have access to this quiz',
            );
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
                multipleChoiceAwardPartiallyCorrect:
                    q.multipleChoiceAwardPartiallyCorrect,
                answers: q.answers.map((a: any) => ({
                    id: a.id,
                    text: a.text,
                    isCorrect: a.isCorrect,
                })),
            })),
        };
    }

    async createQuiz(materialId: number, data: CreateQuizDto, userId: number) {
        const page = await this.createPage(materialId, userId);
        const existing = await this.prisma.quiz.findUnique({
            where: { parentMaterialId: page.uniqueid },
        });
        if (existing)
            throw new ForbiddenException(
                'Quiz already exists for this material',
            );

        const quiz = await this.prisma.quiz.create({
            data: {
                parentMaterialId: page.uniqueid,
                minimumPointsRequired: data.minimumPointsRequired,
                minimumPercentageRequired:
                    data.minimumPercentageRequired ?? 100,
                isPercentageMode: data.isPercentageMode ?? false,
                questions: {
                    create: data.questions.map((q) => ({
                        text: q.text ?? '',
                        awardedPoints: q.awardedPoints,
                        isMultipleChoice: q.isMultipleChoice ?? false,
                        multipleChoiceAwardPartiallyCorrect:
                            q.multipleChoiceAwardPartiallyCorrect ?? false,
                        answers: { create: q.answers },
                    })),
                },
            },
            include: { questions: { include: { answers: true } } },
        });

        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialIdForUser(
        materialId: number,
        pageNumber: number,
        userId: number,
    ): Promise<GetQuizDto> {
        const quiz = await this.findQuizByMaterialId(materialId, pageNumber);
        await this.verifyUserCanAccessQuiz(quiz.id, userId);
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialIdForAdmin(
        materialId: number,
        pageNumber: number,
        userId: number,
    ): Promise<GetQuizDto> {
        await this.verifyCanEditMaterial(materialId, pageNumber, userId);
        const quiz = await this.findQuizByMaterialId(materialId, pageNumber);
        return this.mapToGetQuizDto(quiz);
    }

    async verifyQuestionPartOfQuiz(quizId: number, questionId: number) {
        // Jeżeli questionId jest -1 (tworzymy nowe pytanie), to backend wybiera ID, więc nie trzeba sprawdzać
        if (questionId == -1) return;

        const exists = await this.prisma.quizQuestion.findFirst({
            where: { quizId: quizId, id: questionId },
        });
        if (exists == undefined)
            throw new ForbiddenException(
                'Question with does not belong to the course',
            );
    }

    async verifyAnswerPartOfQuestion(answerId: number, questionId: number) {
        if (answerId == undefined) return;

        const exists = await this.prisma.quizAnswer.findFirst({
            where: { id: answerId, questionId: questionId },
        });

        if (exists != undefined)
            throw new ForbiddenException(
                'Answer does not belong to the Question',
            );
    }

    async updateQuiz(
        materialId: number,
        pageNumber: number,
        quizData: UpdateQuizDto,
        userId: number,
    ): Promise<GetQuizDto> {
        await this.verifyCanEditMaterial(materialId, pageNumber, userId);
        const quiz = await this.findQuizByMaterialId(materialId, pageNumber);

        for (const question of quizData.questions) {
            this.verifyQuestionPartOfQuiz(quiz.id, question.id);

            // Obsługa usunięć za pomocą flagi destroy
            if (question.destroy) {
                await this.prisma.quizQuestion.delete({
                    where: { id: question.id },
                });
                continue;
            }
            const updatedQuestion = await this.prisma.quizQuestion.upsert({
                where: { id: question.id },
                create: {
                    text: question.text ?? '',
                    awardedPoints: question.awardedPoints ?? 1,
                    isMultipleChoice: question.isMultipleChoice,
                    multipleChoiceAwardPartiallyCorrect:
                        question.multipleChoiceAwardPartiallyCorrect,
                    quizId: quiz.id,
                },
                update: {
                    text: question.text,
                    awardedPoints: question.awardedPoints,
                    isMultipleChoice: question.isMultipleChoice,
                    multipleChoiceAwardPartiallyCorrect:
                        question.multipleChoiceAwardPartiallyCorrect,
                },
            });

            for (const answer of question.answers) {
                this.verifyAnswerPartOfQuestion(updatedQuestion.id, answer.id);
                // Obsługa usunięć odpowiedzi za pomocą flagi destroy
                if (answer.destroy) {
                    await this.prisma.quizAnswer.delete({
                        where: { id: answer.id },
                    });
                    continue;
                }
                await this.prisma.quizAnswer.upsert({
                    where: { id: answer.id },
                    create: {
                        text: answer.text!,
                        isCorrect: answer.isCorrect,
                        questionId: updatedQuestion.id,
                    },
                    update: { text: answer.text, isCorrect: answer.isCorrect },
                });
            }
        }

        const newQuiz = await this.prisma.quiz.update({
            where: { id: quiz.id },
            data: {
                minimumPointsRequired: quizData.minimumPointsRequired,
                minimumPercentageRequired: quizData.minimumPercentageRequired,
                isPercentageMode: quizData.isPercentageMode,
            },
            include: { questions: { include: { answers: true } } },
        });
        return this.mapToGetQuizDto(newQuiz);
    }

    async deleteQuiz(
        materialId: number,
        pageNumber: number,
        userId: number,
    ): Promise<void> {
        await this.verifyCanEditMaterial(materialId, pageNumber, userId);
        const quiz = await this.findQuizByMaterialId(materialId, pageNumber);
        await this.prisma.quiz.delete({ where: { id: quiz.id } });
        await this.prisma.coursematerials.delete({
            where: { uniqueid: materialId },
        });
        await this.prisma.materialpages.deleteMany({
            where: { materialid: materialId, page_number: pageNumber },
        });
    }
}
