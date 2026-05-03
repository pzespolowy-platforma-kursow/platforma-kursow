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

@Module({
  imports: [PrismaModule, UsersModule, CoursesModule, AuthModule, MaterialsModule, InvitesModule, UploadModule, InboxModule],
  controllers: [MaterialsController],
  providers: [MaterialsService],
})
export class AppModule {}
