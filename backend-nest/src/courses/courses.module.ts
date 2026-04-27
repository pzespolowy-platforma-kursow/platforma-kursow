import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { InvitesService } from 'src/invite/invite.service';
import { InboxModule } from '../inbox/inbox.module';

@Module({
  imports: [PrismaModule, InboxModule],
  providers: [CoursesService, InvitesService],
  controllers: [CoursesController],
})
export class CoursesModule {}
