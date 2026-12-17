import { Global, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// import * as nodemailer from 'nodemailer';
import { forgotPasswordTemplate, welcomeTemplate } from '../../../common/mail/mail.templates';
import Mailjet from 'node-mailjet';

@Global()
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly mailjet: Mailjet;
  // private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.mailjet = new Mailjet({
      apiKey: this.config.getOrThrow<string>('mail.mailJetKey'),
      apiSecret: this.config.getOrThrow<string>('mail.mailJetSecretKey'),
    });
  }

  async sendWelcomeMail(to: string, name: string, token: string): Promise<void> {
    try {
      const frontendUrl = this.config.get<string>('app.frontendUrl');
      const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;

      await this.sendViamaijet({
        to,
        subject: 'Welcome to FitNexus! Please verify your email',
        html: welcomeTemplate(name, verifyUrl),
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending welcome email', error);
    }
  }

  private async sendViamaijet({
    to,
    subject,
    html,
  }: {
    to: string;
    subject: string;
    html: string;
  }) {
    const from = this.config.getOrThrow<string>('mail.mailFrom');

    try {
      const response = await this.mailjet.post('send', { version: 'v3.1' }).request({
        Messages: [
          {
            From: { Email: from, Name: 'Fitnexus' },
            To: [{ Email: to }],
            Subject: subject,
            HTMLPart: html,
          },
        ],
      });

      const result = response.body as any;
      const msg = result?.Messages?.[0];
      if (msg?.Status !== 'success') {
        throw new Error(`Mailjet rejected message: ${JSON.stringify(msg?.Errors ?? result)}`);
      }
      this.logger.log(`Mailjet accepted mail to ${to}`);
    } catch (error: any) {
      this.logger.error(
        `Mailjet failed: ${error?.statusCode ?? ''} ${JSON.stringify(error?.response?.data ?? error?.message)}`,
      );
      throw error;
    }
  }
}
