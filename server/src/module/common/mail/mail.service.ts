import { Global, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { forgotPasswordTemplate, welcomeTemplate } from '../../../common/mail/mail.templates';
import Mailjet, { Message } from 'node-mailjet';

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
  }): Promise<void> {
    const mailForm = this.config.get<string>('mail.mailFrom');

    const response = await this.mailjet.post('send', { version: 'v3.1' }).request({
      Messages: [
        {
          From: {
            Email: mailForm,
            Name: 'Fitnexus',
          },
          To: [{ Email: to }],
          Subject: subject,
          HTMLPart: html,
        },
      ],
    });
    this.logger.debug(`Mailjet response: ${JSON.stringify(response.body)}`);
  }
}
