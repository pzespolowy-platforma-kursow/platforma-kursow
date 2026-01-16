import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { AuthModule } from './auth/auth.module';
import { CheckpointsModule } from './checkpoints/checkpoints.module';
import { MaterialsController } from './materials/materials.controller';
import { MaterialsService } from './materials/materials.service';
import { MaterialsModule } from './materials/materials.module';

@Module({
  imports: [PrismaModule, UsersModule, CoursesModule, AuthModule, CheckpointsModule,MaterialsModule],
  controllers: [MaterialsController],
  providers: [MaterialsService],
})
export class AppModule {}
