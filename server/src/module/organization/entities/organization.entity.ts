import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/entity/baseEntity';
import { Address } from '../../common/address/entities/address.entity';

@Entity({ name: 'organization', schema: 'public' })
@Index('oranization-slug', ['slug'], { unique: true })
export class Organization extends BaseEntity {
  @Column({ type: 'varchar', length: 150 })
  orgEnglishName: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  orgNepaliName: string;

  @Column({ type: 'varchar', length: 180 })
  slug: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  telNumber: string;

  @OneToOne(() => Address, (address) => address.organization, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'address_id' })
  address: Address;
}
