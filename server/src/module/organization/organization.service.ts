import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { DataSource } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { Auth } from '../auth/entities/auth.entity';
import { User } from '../user/entities/user.entity';
import { Province } from '../common/location/entities/province.entity';
import { District } from '../common/location/entities/district.entity';
import { Municipality } from '../common/location/entities/municipality.entity';
import { Ward } from '../common/location/entities/ward.entity';
import { Address } from '../common/address/entities/address.entity';
import { generatePassword, generateRamdomPassword } from '../../utils/password.utils';
import { tokenGenerationUtils } from '../../utils/token.generation.utils';
import { parseExpiryDuration } from '../../utils/duration.util';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../common/mail/mail.service';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}
  async createOrganization(createOrganizationDto: CreateOrganizationDto) {
    return this.dataSource.transaction(async (manager) => {
      const organizationRepo = manager.getRepository(Organization);
      const authRepo = manager.getRepository(Auth);
      const userRepo = manager.getRepository(User);

      // locations repo
      const provinceRepo = manager.getRepository(Province);
      const districtRepo = manager.getRepository(District);
      const municipalityRepo = manager.getRepository(Municipality);
      const wardRepo = manager.getRepository(Ward);

      // address repo
      const addressRepo = manager.getRepository(Address);

      const existringEmail = await authRepo.findOne({
        where: { email: createOrganizationDto.email },
      });

      if (existringEmail) {
        throw new ConflictException('This email already registred.');
      }

      // validation the location id that is exist or not

      const province = await provinceRepo.findOne({
        where: { id: createOrganizationDto.provinceId },
      });

      if (!province) {
        throw new NotFoundException('Province not found');
      }

      const district = await districtRepo.findOne({
        where: { id: createOrganizationDto.districtId },
        relations: {
          province: true,
        },
      });

      if (!district) {
        throw new NotFoundException('District not found');
      }

      if (district.province.id !== province.id) {
        throw new BadRequestException(
          'The selected district does not belong to the selected province.',
        );
      }

      const municipality = await municipalityRepo.findOne({
        where: { id: createOrganizationDto.municipalityId },
        relations: { district: true },
      });

      if (!municipality) {
        throw new NotFoundException('Municipality not found.');
      }

      if (municipality.district.id !== district.id) {
        throw new BadRequestException(
          'The selected municipality does not belong to the selected district.',
        );
      }

      const ward = await wardRepo.findOne({
        where: { id: createOrganizationDto.wardId },
        relations: { municipality: true },
      });

      if (!ward) {
        throw new NotFoundException('Ward not found.');
      }

      if (ward.municipality.id !== municipality.id) {
        throw new BadRequestException(
          'The selected ward does not belong to the selected municipality.',
        );
      }

      const organizationAddress = await addressRepo.create({
        streetAddress: null,
        postalCode: null,
        province: province,
        district: district,
        municipality: municipality,
        ward: ward,
      });

      await addressRepo.save(organizationAddress);

      const organization = await organizationRepo.create({
        orgEnglishName: createOrganizationDto.orgEnglishName,
        orgNepaliName: createOrganizationDto.orgNepaliName,
        email: createOrganizationDto.email,
        address: organizationAddress,
        phoneNumber: createOrganizationDto.phoneNumber,
        telNumber: createOrganizationDto.telNumber ?? null,
      });

      await organizationRepo.save(organization);

      const user = await userRepo.create({
        firstName: createOrganizationDto.firstName,
        lastName: createOrganizationDto.lastName,
      });

      await userRepo.save(user);

      const organiationRandomPasword = generateRamdomPassword(16);

      const organizationTempPassword = await generatePassword(organiationRandomPasword);

      const { rawToken, hashedToken } = tokenGenerationUtils();
      const verificationExpiry = parseExpiryDuration(
        this.configService.get('mail.passwordResetExpiresIn'),
        '24h',
      );

      const auth = await authRepo.create({
        email: createOrganizationDto.email,
        passwordHash: organizationTempPassword,
        passwordChangeTokenHash: hashedToken,
        passwordChangeExpiresAt: verificationExpiry.expiresAt,
        user: user,
      });

      await authRepo.save(auth);

      this.mailService.sendOrganizationWelComeEmail(
        createOrganizationDto?.email,
        createOrganizationDto.orgEnglishName,
        rawToken,
        organiationRandomPasword,
        createOrganizationDto.email,
      );

      return {
        message: 'Organization created successfully.',
      };
    });
  }

  findAll() {
    return `This action returns all organization`;
  }

  findOne(id: number) {
    return `This action returns a #${id} organization`;
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}
