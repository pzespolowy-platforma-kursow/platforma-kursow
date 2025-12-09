import { Body, Controller, Delete, Get, Param, Post, Put, Query, Inject, UseGuards, Req } from '@nestjs/common'
import { CoursesService } from './courses.service'
import { AuthGuard } from '@nestjs/passport'

@Controller()
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('user/courses')
  async getUserCourses(@Query('userId') userId?: string) {
    return this.coursesService.getUserCourses(userId ? Number(userId) : undefined)
  }

  @Get('course/:id')
  async getCourse(@Param('id') id: string) {
    return this.coursesService.getCourse(Number(id))
  }

  @Post('course')
  @UseGuards(AuthGuard('jwt'))
  async createCourse(@Req() req: any, @Body() body: any) {
    // author will be set from token if not provided
    const payload = { ...body }
    if (!payload.author && req.user) payload.author = req.user.id
    return this.coursesService.createCourse(payload)
  }

  @Put('course/:id')
  @UseGuards(AuthGuard('jwt'))
  async updateCourse(@Param('id') id: string, @Body() body: any) {
    return this.coursesService.updateCourse(Number(id), body)
  }

  @Delete('course/:id')
  @UseGuards(AuthGuard('jwt'))
  async deleteCourse(@Param('id') id: string) {
    return this.coursesService.deleteCourse(Number(id))
  }

  // materials
  @Get('course/:id/content')
  async getMaterials(@Param('id') id: string) {
    return this.coursesService.getMaterials(Number(id))
  }

  @Get('course/:id/content/:materialId')
  async getMaterial(@Param('materialId') materialId: string) {
    return this.coursesService.getMaterial(Number(materialId))
  }

  @Post('course/:id/content')
  @UseGuards(AuthGuard('jwt'))
  async createMaterial(@Param('id') id: string, @Body() body: any) {
    return this.coursesService.createMaterial(Number(id), body)
  }

  @Put('course/:id/content/:materialId')
  @UseGuards(AuthGuard('jwt'))
  async updateMaterial(@Param('materialId') materialId: string, @Body() body: any) {
    return this.coursesService.updateMaterial(Number(materialId), body)
  }

  @Delete('course/:id/content/:materialId')
  @UseGuards(AuthGuard('jwt'))
  async deleteMaterial(@Param('materialId') materialId: string) {
    return this.coursesService.deleteMaterial(Number(materialId))
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('checkpoint/course/:id/:page')
  async createCheckpoint(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    // set userId from token if missing
    const userId = body.userId || (req.user && req.user.id)
    return this.coursesService.createCheckpoint(Number(id), { userId, points: body.points })
  }
}
