import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class VerifyEmailDto {
  @IsString()
  @IsNotEmpty()
  @Length(64, 64, { message: 'Invalid verification token format' })
  token: string;
}

export class ResendVerificationDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ForgetPassword {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
export class ResetPassword {
  @IsNotEmpty()
  @Length(64, 64, { message: 'Invalid verification token format' })
  token: string;

  @IsNotEmpty()
  password: string;
}
