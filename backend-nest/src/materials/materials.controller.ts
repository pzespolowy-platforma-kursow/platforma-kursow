import { Controller, Post, Param, UseGuards, Req, Get } from '@nestjs/common';
import { MaterialsService } from './materials.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

@Controller('materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':id/purchase')
  async purchaseMaterial(@Param('id') materialId: string, @Req() req) {
    return this.materialsService.purchaseMaterial(req.user.userId, parseInt(materialId, 10));
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id/check-access')
  async checkAccess(@Param('id') materialId: string, @Req() req) {
    const userId: number | null = req.user?.userId ?? null;
    const hasAccess = await this.materialsService.checkUserAccess(userId, parseInt(materialId, 10));
    return { hasAccess };
  }
}
