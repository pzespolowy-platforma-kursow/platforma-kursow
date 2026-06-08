import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { QuizService } from './quiz.service';

@ApiTags('quiz')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('quiz')
export class QuizController {
    constructor(private readonly quizService: QuizService) {}

    @Post(':materialId')
    createQuiz(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Body() dto: CreateQuizDto,
        @Req() req: any,
    ) {
        return this.quizService.createQuiz(materialId, dto, req.user.userId);
    }

    @Get(':materialId/:pageNumber/admin')
    getQuizByMaterialIdForAdmin(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Param('pageNumber', ParseIntPipe) pageNumber: number,
        @Req() req: any,
    ) {
        return this.quizService.getQuizByParentMaterialIdForAdmin(
            materialId,
            pageNumber,
            req.user.userId,
        );
    }

    @Get(':materialId/:pageNumber')
    getQuizByMaterialId(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Param('pageNumber', ParseIntPipe) pageNumber: number,
        @Req() req: any,
    ) {
        return this.quizService.getQuizByParentMaterialIdForUser(
            materialId,
            pageNumber,
            req.user.userId,
        );
    }

    @Patch(':materialId/:pageNumber')
    updateQuiz(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Param('pageNumber', ParseIntPipe) pageNumber: number,
        @Body() dto: UpdateQuizDto,
        @Req() req: any,
    ) {
        const userId = req.user.userId;
        return this.quizService.updateQuiz(materialId, pageNumber, dto, userId);
    }

    @Delete(':materialId/:pageNumber')
    @HttpCode(204)
    async deleteQuiz(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Param('pageNumber', ParseIntPipe) pageNumber: number,
        @Req() req: any,
    ) {
        const userId = req.user.userId;
        await this.quizService.deleteQuiz(materialId, pageNumber, userId);
    }
}
