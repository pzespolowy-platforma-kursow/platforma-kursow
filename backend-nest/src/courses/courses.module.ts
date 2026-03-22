import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { InvitesService } from 'src/invite/invite.service';

@Module({
  imports: [PrismaModule],
  providers: [CoursesService, InvitesService],
  controllers: [CoursesController],
})
export class CoursesModule {}
