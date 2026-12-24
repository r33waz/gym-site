import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';
import { Province } from '../../location/entities/province.entity';
import { District } from '../../location/entities/district.entity';
import { Municipality } from '../../location/entities/municipality.entity';
import { Ward } from '../../location/entities/ward.entity';
import { Organization } from '../../../organization/entities/organization.entity';

@Entity({ name: 'address', schema: 'public' })
export class Address extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  streetAddress: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  postalCode: string | null;

  @ManyToOne(() => Province, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'province_id' })
  province: Province;

  @ManyToOne(() => District, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'district_id' })
  district: District;

  @ManyToOne(() => Municipality, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'municipality_id' })
  municipality: Municipality;

  @ManyToOne(() => Ward, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'ward_id' })
  ward: Ward;

  @OneToOne(() => Organization, (organization) => organization.address)
  organization: Organization;
}
