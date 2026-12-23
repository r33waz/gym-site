import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../shared/entity/baseEntity';

@Entity({ name: 'organization', schema: 'public' })
@Index('oranization-slug', ['slug'], { unique: true })
export class Organization extends BaseEntity {
  @Column({ type: 'varchar', length: 150 })
  orgEnglishName: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  orgNeplaihName: string;

  @Column({ type: 'varchar', length: 180 })
  slug: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 225, unique: true })
  telNumber: string;

  
}
