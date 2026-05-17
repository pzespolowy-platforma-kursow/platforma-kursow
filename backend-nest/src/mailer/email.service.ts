import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendPasswordRecoveryEmail(user: any, resetToken: string){
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    await this.mailerService.sendMail({
      to: user.email,
      template: './recovery',
      context: {
        name: user.name,
        resetUrl,
      },
      subject: 'Reset hasła',
    });
  }
}