import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/entity/baseEntity';
import { AuthStatus } from '../../../constant/enum/common.enum';
import { User } from '../../user/entities/user.entity';
@Entity({ name: 'auth', schema: 'public' })
@Index('IDX_users_email', ['email'])
export class Auth extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: AuthStatus,
    enumName: 'auth_status_enum',
    default: AuthStatus.PENDING_VERIFICATION,
  })
  status: AuthStatus;

  @Column({ type: 'varchar', length: 64, nullable: true, select: false })
  emailVerificationTokenHash: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  emailVerificationExpiresAt: Date | null;

  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  @Column({ type: 'boolean', default: false })
  isPhoneVerified: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true, select: false })
  passwordChangeTokenHash: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  passwordChangeExpiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  passwordChangedAt: Date | null;

  @Column({ type: 'int', default: 0 })
  loginfailedAttempts: number;

  @Column({ type: 'int', default: 0 })
  failedAttempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  lockedUntil: Date | null;

  @OneToOne(() => User, (user) => user.auth, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
