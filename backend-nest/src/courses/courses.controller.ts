import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { CreateMaterialDto } from './dto/create-material.dto';
import { CreateMaterialPageDto } from './dto/create-material-page.dto';
import { UpdateCourseDescriptionDto } from './dto/update-course-description.dto';
import { CreateCourseRatingDto } from './dto/create-course-rating.dto';
import { CreateCourseReviewDto } from './dto/create-course-review.dto';
import { InvitesService } from 'src/invite/invite.service';
import { ApiBearerAuth, ApiBody, ApiQuery } from '@nestjs/swagger';

@Controller('courses')
export class CoursesController {
    constructor(private coursesService: CoursesService, private inviteService: InvitesService) { }

    // GET /courses
    @Get()
    findPublic() {
        return this.coursesService.findPublic();
    }
    
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get("my")
    getMyCourses(@Req() req) {
        return this.coursesService.getMyCourses(req.user.userId);
    }
    
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('authored')
    getAuthoredCourses(@Req() req) {
        return this.coursesService.getAuthoredCourses(req.user.userId);

    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('applications')
    getApplications(@Req() req) {
        return this.coursesService.getApplicationsForAuthor(req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('saved')
    getSavedCourses(@Req() req) {
        return this.coursesService.getSavedCourses(req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post('applications/:applicationId/accept')
    acceptApplication(
        @Param('applicationId') applicationId: string,
        @Req() req,
    ) {
        return this.coursesService.acceptApplication(
            Number(applicationId),
            req.user.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post('applications/:applicationId/reject')
    rejectApplication(
        @Param('applicationId') applicationId: string,
        @Req() req,
    ) {
        return this.coursesService.rejectApplication(
            Number(applicationId),
            req.user.userId,
        );
    }

    @ApiBearerAuth()
    @Get(':id/description')
    @ApiQuery({name: 'code', required:false})
    @UseGuards(OptionalJwtAuthGuard)
    getDescription(
        @Param('id') id: string, 
        @Req() req,
        @Query('code') inviteCode?: string
    ) {
        return this.coursesService.getDescription(Number(id), req?.user?.userId, inviteCode);
    }

    // GET /courses/:id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.coursesService.findOne(+id);
    }

    // POST /courses (użytkownik zalogowany)
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Body() dto: CreateCourseDto, @Req() req: any) {
        return this.coursesService.create(dto, req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/description')
    updateDescription(
        @Param('id') id: string,
        @Body() dto: UpdateCourseDescriptionDto,
        @Req() req,
    ) {
        return this.coursesService.updateDescription(Number(id), req.user.userId, dto.description, dto.shortDescription);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/enroll')
    @ApiBody({
        schema: {
            properties: {
                code: {type: 'string'}
            }
        },
        required: false
    })
    enroll(
        @Param('id') courseId: string,
        @Req() req,
        @Body("code") code? : string
    ) {
        const userId : number = req.user.userId;
        return this.coursesService.enroll(
            userId,
            Number(courseId),
            code
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/apply')
    applyToPartialCourse(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.applyToPartialCourse(
            Number(courseId),
            req.user.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/unenroll')
    unenroll(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.unenroll(
            req.user.userId,
            Number(courseId),
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/save')
    saveCourse(
        @Param('id') courseId: string,
        @Body() body: { type: 'FAVORITE' | 'WATCH_LATER' },
        @Req() req,
    ) {
        return this.coursesService.saveCourse(req.user.userId, Number(courseId), body.type);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Delete(':id/save')
    unsaveCourse(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.unsaveCourse(req.user.userId, Number(courseId));
    }

    @ApiBearerAuth()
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

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/content')
    createContent(
        @Param('id') courseId: string,
        @Req() req,
        @Body() dto: CreateMaterialDto,
    ) {
        return this.coursesService.addCourseContent(
            Number(courseId),
            req.user.userId,
            dto,
        );
    }

    // GET /courses/:id/materials (zalogowany)
    @ApiBearerAuth()
    @Get(':id/materials')
    getMaterials(
        @Param('id') courseId: string,
        @Req() req,
    ) {
        return this.coursesService.getMaterials(
            Number(courseId),
            req?.user?.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':courseId/materials/:materialId/complete')
    completeMaterial(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Req() req,
    ) {
        return this.coursesService.completeMaterialInCourse(
            Number(courseId),
            Number(materialId),
            req.user.userId,
        );
    }
    @ApiBearerAuth()
    @UseGuards(OptionalJwtAuthGuard)
    @Get(':courseId/materials/:materialId/page/:page')
    getMaterialPage(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Param('page') page: string,
        @Req() req,
    ) {
        return this.coursesService.getMaterialPage(
            Number(courseId),
            Number(materialId),
            Number(page),
            req?.user?.userId,
        );
    }

    @Get(':courseId/materials/:materialId/page/:page/next')
    getNextMaterialPage(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Param('page') page: string,
        @Req() req,
    ) {
        return this.coursesService.getNextMaterialPage(
            Number(courseId),
            Number(materialId),
            Number(page),
            req?.user?.userId,
        );
    }

    @Get(':courseId/materials/:materialId/page/:page/previous')
    getPreviousMaterialPage(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Param('page') page: string,
        @Req() req,
    ) {
        return this.coursesService.getPreviousMaterialPage(
            Number(courseId),
            Number(materialId),
            Number(page),
            req?.user?.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':courseId/materials/:materialId/page/:page/view')
    viewMaterialPage(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Param('page') page: string,
        @Req() req,
    ) {
        return this.coursesService.viewMaterialPage(
            Number(courseId),
            Number(materialId),
            Number(page),
            req.user.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':courseId/materials/:materialId/pages')
    createMaterialPage(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Body() dto: CreateMaterialPageDto,
        @Req() req,
    ) {
        return this.coursesService.createMaterialPage(
            Number(courseId),
            Number(materialId),
            dto,
            req.user.userId,
        );
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/rate')
    rateCourse(
        @Param('id') courseId: string,
        @Body() dto: CreateCourseRatingDto,
        @Req() req,
    ) {
        return this.coursesService.rateCourse(Number(courseId), req.user.userId, dto.rating);
    }

    @Get(':id/reviews')
    getReviews(@Param('id') courseId: string) {
        return this.coursesService.getReviews(Number(courseId));
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':id/review')
    addReview(
        @Param('id') courseId: string,
        @Body() dto: CreateCourseReviewDto,
        @Req() req,
    ) {
        return this.coursesService.addReview(Number(courseId), req.user.userId, dto.content);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post(':courseId/materials/:materialId/pages/:page/submit')
    @UseInterceptors(FileInterceptor('file'))
    submitAttachment(
        @Param('courseId') courseId: string,
        @Param('materialId') materialId: string,
        @Param('page') page: string,
        @UploadedFile() file: Express.Multer.File,
        @Req() req,
    ) {
        return this.coursesService.submitAttachment(
            Number(courseId),
            Number(materialId),
            Number(page),
            req.user.userId,
            file,
        );
    }
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Post('bookmarks')
    addBookmark(
        @Body() body: { pageId: number; note?: string },
        @Req() req,
    ) {
        return this.coursesService.createBookmark(body.pageId, req.user.userId, body.note);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Delete('bookmarks')
    removeBookmark(
        @Body() body: { pageId: number },
        @Req() req,
    ) {
        return this.coursesService.removeBookmark(body.pageId, req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('bookmarks/:materialId')
    getBookmarks(
        @Param('materialId', ParseIntPipe) materialId: number,
        @Req() req,
    ) {
        return this.coursesService.getBookmarksByMaterial(materialId, req.user.userId);
    }
}
