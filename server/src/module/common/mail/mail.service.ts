import { Global, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { forgotPasswordTemplate, welcomeTemplate } from '../../../common/mail/mail.templates';

@Global()
@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('mail.smtpHost')?.trim();
    const port = Number(this.config.get('mail.smtpPort'));
    const secureRaw = this.config.get('mail.smtpSecure');
    const secure = secureRaw === true || secureRaw === 'true';
    const user = this.config.get<string>('mail.smtpUser')?.trim();
    const pass = this.config.get<string>('mail.smtpPass')?.trim();

    this.logger.log(
      `SMTP Config -> host: ${host}, port: ${port}, user: ${user}, passLen: ${pass?.length ?? 0}`,
    );

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.transporter.verify();
      this.logger.log('SMTP transporter connected and verified');
    } catch (error) {
      this.logger.error('SMTP connection verification failed', error);
    }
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
