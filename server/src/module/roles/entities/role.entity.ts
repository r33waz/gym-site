import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { BaseEntity } from '../../../shared/entity/baseEntity';
import { UserRole } from './user-role.entity';
import { Organization } from '../../organization/entities/organization.entity';

@Entity({ name: 'role', schema: 'public' })
@Index('UQ_role_organization_code', ['organization', 'roleCode'], {
  unique: true,
})
export class Role extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  roleCode: string;

  @Column({ type: 'varchar', length: 100 })
  roleName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => Organization, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: UserRole[];
}