import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import * as nodemailer from 'nodemailer';
@Global()
@Module({
  providers: [MailService]
})
export class MailModule {}
