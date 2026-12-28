import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../shared/entity/baseEntity';
import { UserRole } from './user-role.entity';

@Entity({ name: 'role', schema: 'public' })
export class Role extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  roleCode: string;

  @Column({ type: 'varchar', length: 100 })
  roleName: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  description: string | null;

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive: boolean;

  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: UserRole[];
}
