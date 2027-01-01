import { Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/entity/baseEntity';
import { User } from '../../user/entities/user.entity';
import { Role } from './role.entity';
import { Organization } from '../../organization/entities/organization.entity';

@Entity()
export class UserRole extends BaseEntity {
  @ManyToOne(() => User, (user) => user.userRoles, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Role, (role) => role.userRoles, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => Organization, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization | null;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'assigned_by' })
  assignedBy: User | null;
}
