import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  IsUUID
} from 'class-validator';



export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  orgEnglishName: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  orgNepaliName?: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(225)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phoneNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telNumber?: string;

  @IsOptional()
  @IsUrl()
  websit: string;

  @IsUUID()
  provinceId: string;

  @IsString()
  districtId: string;

  @IsString()
  municipalityId: string;

  @IsString()
  wardId: string;

  @IsOptional()
  @IsUrl()
  logo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;
}
