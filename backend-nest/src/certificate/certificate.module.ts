import { Module } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { CertificateController } from './certificate.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { UploadModule } from '../upload/upload.module';

@Module({
    imports: [PrismaModule, HttpModule, ConfigModule, UploadModule],
    providers: [CertificateService],
    controllers: [CertificateController],
})
export class CertificateModule {}
