import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { AuthModule } from './auth/auth.module';
import { MaterialsController } from './materials/materials.controller';
import { MaterialsService } from './materials/materials.service';
import { MaterialsModule } from './materials/materials.module';
import { InvitesModule } from './invite/invites.module';
import { CertificateService } from './certificate/certificate.service';
import { CertificateController } from './certificate/certificate.controller';

@Module({
  imports: [PrismaModule, UsersModule, CoursesModule, AuthModule, MaterialsModule, InvitesModule],
  controllers: [MaterialsController, CertificateController],
  providers: [MaterialsService, CertificateService],
})
export class AppModule {}
