import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { InvitesService } from 'src/invite/invite.service';
import { InboxModule } from '../inbox/inbox.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [PrismaModule, InboxModule, UploadModule],
  providers: [CoursesService, InvitesService],
  controllers: [CoursesController],
  exports: [CoursesService],
})
export class CoursesModule {}
