// checkpoints.controller.ts
import { Controller, Post, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CheckpointsService } from './checkpoints.service';

@Controller('checkpoint')
export class CheckpointsController {
  constructor(private readonly checkpointsService: CheckpointsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('course/:id/:page')
  saveProgress(
    @Param('id') courseId: string,
    @Param('page') page: string,
    @Req() req,
  ) {
    return this.checkpointsService.saveProgress(
      req.user.userId,
      Number(courseId),
      Number(page),
    );
  }
}
