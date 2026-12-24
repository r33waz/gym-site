import { Module } from '@nestjs/common';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Province } from '../location/entities/province.entity';
import { District } from '../location/entities/district.entity';
import { Municipality } from '../location/entities/municipality.entity';
import { Ward } from '../location/entities/ward.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Province, District, Municipality, Ward])],
  controllers: [AddressController],
  providers: [AddressService],
})
export class AddressModule {}
