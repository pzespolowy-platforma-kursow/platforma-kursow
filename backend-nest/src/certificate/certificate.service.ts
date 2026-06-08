import { ForbiddenException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CertificateService {
    private readonly PDFMONKEY_URL = 'https://api.pdfmonkey.io/api/v1/documents';
    private readonly API_KEY: string;
    private readonly TEMPLATE_ID: string;

    constructor(
        private readonly prismaService: PrismaService,
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
        private readonly uploadService: UploadService,
    ) {
        this.API_KEY = this.configService.get<string>('PDFMONKEY_API_KEY') ?? '';
        this.TEMPLATE_ID = this.configService.get<string>('PDFMONKEY_TEMPLATE_ID') ?? '';
    }

    private async canCertify(userId: number, courseId: number): Promise<boolean> {
        const enrollment = await this.prismaService.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
            include: { usersmaterialprogress: true },
        });
        if (!enrollment) return false;

        const materials = await this.prismaService.coursematerials.findMany({
            where: { courseid: courseId },
            select: { uniqueid: true },
        });
        if (materials.length === 0) return false;

        return materials.every(material =>
            enrollment.usersmaterialprogress.some(
                p => p.materialid === material.uniqueid && p.completed,
            ),
        );
    }

    private async getIssuedCertificate(userId: number, courseId: number): Promise<string | null> {
        const enrollment = await this.prismaService.userscourses.findUnique({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
        });
        return enrollment?.certificateURL ?? null;
    }

    private async issueCertificate(userId: number, courseId: number): Promise<string> {
        const user = await this.prismaService.users.findUnique({ where: { id: userId } });
        const course = await this.prismaService.courses.findUnique({ where: { id: courseId } });
        const date = Intl.DateTimeFormat('pl-PL').format(new Date());

        const payload = {
            recipient_name: user!.name,
            course_title: course!.name,
            issue_date: date,
        };

        const createResponse = await firstValueFrom(
            this.httpService.post(
                this.PDFMONKEY_URL,
                {
                    document: {
                        document_template_id: this.TEMPLATE_ID,
                        payload: JSON.stringify(payload),
                        status: 'pending',
                    },
                },
                { headers: { Authorization: `Bearer ${this.API_KEY}` } },
            ),
        );

        const documentId: string = createResponse.data.document.id;
        const pdfmonkeyUrl = await this.pollForDownloadUrl(documentId);

        const pdfResponse = await firstValueFrom(
            this.httpService.get(pdfmonkeyUrl, { responseType: 'arraybuffer' }),
        );
        const buffer = Buffer.from(pdfResponse.data);
        const filename = `certificate-${userId}-${courseId}.pdf`;

        const minioUrl = await this.uploadService.uploadCert(buffer, filename);

        await this.prismaService.userscourses.update({
            where: { userid_courseid: { userid: userId, courseid: courseId } },
            data: { certificateURL: minioUrl },
        });

        return minioUrl;
    }

    private async pollForDownloadUrl(documentId: string, maxAttempts = 20, intervalMs = 3000): Promise<string> {
        for (let i = 0; i < maxAttempts; i++) {
            await new Promise(resolve => setTimeout(resolve, intervalMs));
            const response = await firstValueFrom(
                this.httpService.get(`${this.PDFMONKEY_URL}/${documentId}`, {
                    headers: { Authorization: `Bearer ${this.API_KEY}` },
                }),
            );
            const { status, download_url } = response.data.document;
            if (status === 'success' && download_url) return download_url;
            if (status === 'failure') throw new InternalServerErrorException('Certificate generation failed');
        }
        throw new InternalServerErrorException('Certificate generation timed out');
    }

    async getCertificate(userId: number, courseId: number): Promise<string> {
        const existing = await this.getIssuedCertificate(userId, courseId);

        if (!existing && !(await this.canCertify(userId, courseId))) {
            throw new ForbiddenException('User has not completed all course materials');
        }

        return existing ?? await this.issueCertificate(userId, courseId);
    }
}
