import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendPasswordRecoveryEmail(user: any, recoveryPassword: string){
    await this.mailerService.sendMail({
      to: user.email,
      template: './recovery',
      context: {
        name: user.name,
        token: recoveryPassword,
      },
      subject: 'Reset hasła',
      
    });
  }
}