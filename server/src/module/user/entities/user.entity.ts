import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { UserStatus } from '../../../constant/enum/user.enum';
import { Auth } from '../../auth/entities/auth.entity';
import { BaseEntity } from '../../../shared/entity/baseEntity';
import { Organization } from '../../organization/entities/organization.entity';
import { UserRole } from '../../roles/entities/user-role.entity';
@Entity({ name: 'user', schema: 'public' })
@Index('IDX_users_first_name', ['firstName'])
@Index('IDX_users_last_name', ['lastName'])
@Index('IDX_mobile_number', ['phoneNumber'])
export class User extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 100,
  })
  firstName: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  middleName?: string | null;

  @Column({
    type: 'varchar',
    length: 100,
  })
  lastName: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  phoneNumber: string | null;

  @Column({
    type: 'enum',
    enum: UserStatus,
    enumName: 'user_status_enum',
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @OneToOne(() => Auth, (auth) => auth.user)
  auth: Auth;

  @ManyToOne(() => Organization, (organization) => organization.users, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization | null;

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];
}
