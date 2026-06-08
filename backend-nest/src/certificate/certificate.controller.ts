import { Controller, Get, UseGuards, ParseIntPipe } from '@nestjs/common';
import { Req, Param } from '@nestjs/common'
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger'
import { CertificateService } from './certificate.service'

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)

@Controller('certificate')
export class CertificateController {
	constructor(private readonly certificateService : CertificateService) {
	}
	@Get("/course/:courseId")
	async getCertificate(@Req() req, @Param('courseId', ParseIntPipe) courseId: number){
		const user = req.user.userId;
		return await this.certificateService.getCertificate(user, courseId);

	}
}
