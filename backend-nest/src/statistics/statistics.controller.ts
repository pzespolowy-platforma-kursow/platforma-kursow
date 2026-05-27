import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { StatisticsService } from './statistics.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('statistics')
export class StatisticsController {
    constructor(private readonly statsService: StatisticsService) {}
    @Get('popularcourses')
    async getPopularCourses(@Req() req: any){
        return this.statsService.getMostPopular(req.user)
    }

    @Get('coursesrevenue')
    async getCoursesRevenue(@Req() req: any){
        return this.statsService.getCoursesRevenue(req.user)
    }
    @Get('coursessummary')
    async getCoursesSummary(@Req() req: any){
        return this.statsService.getCoursesSummary(req.user)
    }
}