import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { UpdateQuizAnswerDto, UpdateQuizQuestionDto } from './dto/quiz-question.dto';
import { CreateQuizDto, CreateQuizAnswerDto, CreateQuizQuestionDto } from './dto/create-quiz.dto';
import { GetQuizDto } from './dto/get-quiz.dto';

@Injectable()
export class QuizService {
    constructor(private prisma : PrismaService){}

    async verifyCanEditMaterial(materialId: number, userId: number) {
        const count = await this.prisma.courses.count({
            where: {
                coursematerials: {
                    some: {
                        materialpages: {
                            some: {
                                uniqueid: materialId
                            }
                        }
                    }
                },
                author: userId
            }
        });
        if (count === 0) {
            throw new ForbiddenException('User does not have edit access to this course');
        }
    }

    async createQuiz(materialId: number, data: CreateQuizDto, userId: number) {
        // Verify user can edit this material's course
        await this.verifyCanEditMaterial(materialId, userId);

        // Check if quiz already exists
        const existingQuiz = await this.prisma.quiz.findUnique({ 
            where: { parentMaterialId: materialId } 
        });
        if (existingQuiz !== null) {
            throw new ForbiddenException('Quiz already exists for this material');
        }

        // Create quiz with settings and questions
        const quiz = await this.prisma.quiz.create({
            data: {
                parentMaterialId: materialId,
                minimumPointsRequired: data.minimumPointsRequired,
                minimumPercentageRequired: data.minimumPercentageRequired || 100,
                isPercentageMode: data.isPercentageMode || false,
                questions: {
                    create: data.questions.map(q => ({
                        text: q.text || '',
                        awardedPoints: q.awardedPoints,
                        isMultipleChoice: q.isMultipleChoice || false,
                        multipleChoiceAwardPartiallyCorrect: q.multipleChoiceAwardPartiallyCorrect || false,
                        answers: {
                            create: q.answers
                        }
                    }))
                }
            },
            include: {
                questions: {
                    include: { answers: true }
                }
            }
        });

        return this.mapToGetQuizDto(quiz);
    }

    private async getQuizById(quizId: number) {
        const quiz = await this.prisma.quiz.findUnique({ 
            where: { id: quizId },
            include: {
                questions: {
                    include: { answers: true }
                }
            }
        });
        if (quiz === null) throw new NotFoundException('Quiz not found');
        return quiz;
    }

    private async verifyUserCanAccessQuiz(quizId: number, userId: number) {
        const count = await this.prisma.userscourses.count({
            where: {
                userid: userId,
                courses: {
                    coursematerials: {
                        some: {
                            materialpages: {
                                some: {
                                    quiz: {
                                        id: quizId
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        
        if (count === 0) {
            throw new ForbiddenException('User does not have access to this quiz');
        }
    }

    private async verifyUserCanEditQuiz(quizId: number, userId: number) {
        const count = await this.prisma.courses.count({
            where: {
                author: userId,
                coursematerials: {
                    some: {
                        materialpages: {
                            some: {
                                quiz: {
                                    id: quizId
                                }
                            }
                        }
                    }
                }
            }
        });
        if (count === 0) {
            throw new ForbiddenException('User does not have edit access to this quiz');
        }
    }

    private mapToGetQuizDto(quiz: any): GetQuizDto {
        return {
            id: quiz.id,
            minimumPointsRequired: quiz.minimumPointsRequired,
            minimumPercentageRequired: quiz.minimumPercentageRequired,
            isPercentageMode: quiz.isPercentageMode,
            questions: quiz.questions.map(q => ({
                id: q.id,
                text: q.text,
                awardedPoints: q.awardedPoints,
                isMultipleChoice: q.isMultipleChoice,
                multipleChoiceAwardPartiallyCorrect: q.multipleChoiceAwardPartiallyCorrect,
                answers: q.answers.map(a => ({
                    id: a.id,
                    text: a.text,
                    isCorrect: a.isCorrect
                }))
            }))
        };
    }

    async getQuiz(quizId: number, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanAccessQuiz(quizId, userId);
        const quiz = await this.getQuizById(quizId);
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizForAdmin(quizId: number, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanEditQuiz(quizId, userId);
        const quiz = await this.getQuizById(quizId);
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialId(materialId: number) {
        const quiz = await this.prisma.quiz.findUnique({ 
            where: { parentMaterialId: materialId },
            include: {
                questions: {
                    include: { answers: true }
                }
            }
        });
        if (quiz === null) throw new NotFoundException('Quiz not found for this material');
        return quiz;
    }

    async getQuizByParentMaterialIdForUser(materialId: number, userId: number): Promise<GetQuizDto> {
        const quiz = await this.getQuizByParentMaterialId(materialId);
        await this.verifyUserCanAccessQuiz(quiz.id, userId);
        return this.mapToGetQuizDto(quiz);
    }

    async getQuizByParentMaterialIdForAdmin(materialId: number, userId: number): Promise<GetQuizDto> {
        const quiz = await this.getQuizByParentMaterialId(materialId);
        await this.verifyUserCanEditQuiz(quiz.id, userId);
        return this.mapToGetQuizDto(quiz)
    }

    async updateQuiz(quizId: number, quizData: UpdateQuizDto, userId: number): Promise<GetQuizDto> {
        await this.verifyUserCanEditQuiz(quizId, userId);

        const quiz = await this.prisma.quiz.update({
            where: { id: quizId },
            data: {
                minimumPointsRequired: quizData.minimumPointsRequired,
                minimumPercentageRequired: quizData.minimumPercentageRequired,
                isPercentageMode: quizData.isPercentageMode
            },
            include: {
                questions: {
                    include: { answers: true }
                }
            }
        });

        return this.mapToGetQuizDto(quiz);
    }

    async deleteQuiz(quizId: number, userId: number): Promise<void> {
        await this.verifyUserCanEditQuiz(quizId, userId);

        await this.prisma.quiz.delete({
            where: { id: quizId }
        });
    }
}
