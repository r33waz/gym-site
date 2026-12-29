import { Global, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { forgotPasswordTemplate, organizationWelcomeMail, welcomeTemplate } from '../../../common/mail/mail.templates';

@Global()
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend;

  constructor(private readonly config: ConfigService) {
    this.resend = new Resend(this.config.getOrThrow<string>('mail.resendApiKey'));
  }

  async sendWelcomeMail(to: string, name: string, token: string): Promise<void> {
    try {
      const frontendUrl = this.config.get<string>('app.frontendUrl');
      const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;

      await this.sendViaResend({
        to,
        subject: 'Welcome to FitNexus! Please verify your email',
        html: welcomeTemplate(name, verifyUrl),
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending welcome email', error);
    }
  }

  async sendForgetPasswordMail(to: string, name: string, token: string): Promise<void> {
    try {
      const frontendUrl = this.config.get<string>('app.frontendUrl');
      const verifyUrl = `${frontendUrl}/reset-password?token=${token}`;

      await this.sendViaResend({
        to,
        subject: 'Password reset request',
        html: forgotPasswordTemplate(name, verifyUrl),
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending welcome email', error);
    }
  }

    async sendOrganizationWelComeEmail(to: string, organizationName: string, token: string ,tempPassword:string , email:string): Promise<void> {
    try {
      const frontendUrl = this.config.get<string>('app.frontendUrl');
      const resetPasswordUrl = `${frontendUrl}/reset-password?token=${token}`;
      const loginUrl = `${frontendUrl}/login`;

      await this.sendViaResend({
        to,
        subject: 'Welcome to FitNexus! Your Organization Account Is Ready',
        html: organizationWelcomeMail(
          organizationName,
          loginUrl,
          email,
          tempPassword,
          resetPasswordUrl,
        ),
      });
      this.logger.log(`Organization Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending welcome email', error);
    }
  }

  private async sendViaResend({
    to,
    subject,
    html,
  }: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    const from = this.config.getOrThrow<string>('mail.mailFrom');

    const { data, error } = await this.resend.emails.send({
      from,
      to: [to],
      subject,
      html,
    });

    if (error) {
      this.logger.error(`Resend failed for ${to}: ${error.name} - ${error.message}`);
      throw new Error(error.message);
    }

    this.logger.log(`Resend accepted mail to ${to} (ID: ${data?.id})`);
  }
}
