import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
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

    @Post('material/:materialId')
    createQuiz(
        @Param('materialId') materialId: string,
        @Body() dto: CreateQuizDto,
        @Req() req: any,
    ) {
        return this.quizService.createQuiz(Number(materialId), dto, req.user.userId);
    }

    @Get('material/:materialId/admin')
    getQuizByMaterialIdForAdmin(@Param('materialId') materialId: string, @Req() req: any) {
        return this.quizService.getQuizByParentMaterialIdForAdmin(Number(materialId), req.user.userId);
    }

    @Get('material/:materialId')
    getQuizByMaterialId(@Param('materialId') materialId: string, @Req() req: any) {
        return this.quizService.getQuizByParentMaterialIdForUser(Number(materialId), req.user.userId);
    }

    @Get(':quizId')
    getQuiz(@Param('quizId') quizId: string, @Req() req: any) {
        return this.quizService.getQuiz(Number(quizId), req.user.userId);
    }

    @Get(':quizId/admin')
    getQuizForAdmin(@Param('quizId') quizId: string, @Req() req: any) {
        return this.quizService.getQuizForAdmin(Number(quizId), req.user.userId);
    }


    //@Patch(':quizId')
    //updateQuiz(
    //    @Param('quizId') quizId: string,
    //    @Body() dto: UpdateQuizDto,
    //    @Req() req: any,
    //) {
    //    return this.quizService.updateQuiz(Number(quizId), dto, req.user.userId);
    //}

    @Delete(':quizId')
    @HttpCode(204)
    deleteQuiz(@Param('quizId') quizId: string, @Req() req: any) {
        return this.quizService.deleteQuiz(Number(quizId), req.user.userId);
    }
}
