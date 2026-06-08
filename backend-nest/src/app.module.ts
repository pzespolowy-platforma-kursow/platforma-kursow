import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { AuthModule } from './auth/auth.module';
import { MaterialsController } from './materials/materials.controller';
import { MaterialsService } from './materials/materials.service';
import { MaterialsModule } from './materials/materials.module';
import { InvitesModule } from './invite/invites.module';
import { UploadModule } from './upload/upload.module';
import { InboxModule } from './inbox/inbox.module';
import { QuizModule } from './quiz/quiz.module';
import { StatisticsModule } from './statistics/statistics.module';
import { CertificateModule } from './certificate/certificate.module';

@Module({
  imports: [PrismaModule, UsersModule, CoursesModule, AuthModule, MaterialsModule, InvitesModule, UploadModule, InboxModule, QuizModule, StatisticsModule, CertificateModule],
  controllers: [MaterialsController],
  providers: [MaterialsService],
})
export class AppModule {}
