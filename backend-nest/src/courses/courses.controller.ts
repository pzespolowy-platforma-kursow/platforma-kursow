import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateMaterialDto } from './dto/create-material.dto';

@Controller('courses')
export class CoursesController {
    constructor(private coursesService: CoursesService) { }

    // GET /courses
    @Get()
    findPublic() {
        return this.coursesService.findPublic();
    }

    @UseGuards(JwtAuthGuard)
    @Get("my")
    getMyCourses(@Req() req) {
        return this.coursesService.getMyCourses(req.user.sub);
    }


    // GET /courses/:id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.coursesService.findOne(+id);
    }

    // POST /courses (тільки залогінений)
    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Body() dto: CreateCourseDto, @Req() req: any) {
        return this.coursesService.create(dto, req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/enroll')
    enroll(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.enroll(
            req.user.userId,
            Number(courseId),
        );
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id/content')
    getContent(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.getCourseContent(
            Number(courseId),
            req.user?.userId,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/content')
    createContent(
        @Param('id') courseId: string,
        @Req() req,
        @Body() dto: CreateMaterialDto,
    ) {
        return this.coursesService.addCourseContent(
            Number(courseId),
            req.user.sub,
            dto,
        );
    }

    // courses.controller.ts
    @UseGuards(JwtAuthGuard)
    @Get(':id/materials')
    getMaterials(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.getMaterials(
            Number(courseId),
            req.user.userId,
        );
    }


}
