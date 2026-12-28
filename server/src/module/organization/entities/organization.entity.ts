import { Column, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';

import { BaseEntity } from '../../../shared/entity/baseEntity';
import { Address } from '../../common/address/entities/address.entity';
import { OrganizationStatus } from '../../../constant/enum/organization.enum';
import { User } from '../../user/entities/user.entity';
import { UserRole } from '../../roles/entities/user-role.entity';

@Entity({ name: 'organization', schema: 'public' })
@Index('IDX_organization_email', ['email'], { unique: true })
export class Organization extends BaseEntity {
  @Column({ type: 'varchar', length: 150, nullable: false })
  orgEnglishName: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  orgNepaliName: string | null;

  @Column({ type: 'varchar', length: 225, nullable: false })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: false })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telNumber: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  logo: string | null;

  @Column({
    type: 'enum',
    enum: OrganizationStatus,
    default: OrganizationStatus.TRIAL,
  })
  status: OrganizationStatus;

  @OneToOne(() => Address, (address) => address.organization, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'address_id' })
  address: Address;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];

  @OneToMany(() => UserRole, (userRole) => userRole.organization)
  userRoles: UserRole[];
}
