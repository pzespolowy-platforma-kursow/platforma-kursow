import { Module } from '@nestjs/common';
import { QuizController } from './quiz.controller';
import { QuizService } from './quiz.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CoursesModule } from '../courses/courses.module';

@Module({
    imports: [PrismaModule, CoursesModule],
    controllers: [QuizController],
    providers: [QuizService],
})
export class QuizModule {}
