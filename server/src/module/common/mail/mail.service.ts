import { Global, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { forgotPasswordTemplate, welcomeTemplate } from '../../../common/mail/mail.templates';

@Global()
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('mail.smtpHost'),
      port: Number(this.config.get<number>('mail.smtpPort')),
      secure: this.config.get<boolean>('mail.smtpSecure') ,
      auth: {
        user: this.config.get<string>('mail.smtpUser'),
        pass: this.config.get<string>('mail.smtpPass'),
      },
    });
  }

  async sendWelcomeMail(to: string, name: string, token: string): Promise<void> {
    try {
      const frontendUrl = this.config.get<string>('app.frontendUrl');
      const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;

      await this.transporter.sendMail({
        from: this.config.get<string>('mail.mailFrom'),
        to,
        subject: 'Welcome to FitNexus! Please verify your email',
        html: welcomeTemplate(name, verifyUrl),
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending welcome email', error);
    }
  }
}
