import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';
import { District } from './district.entity';

@Entity({ name: 'province', schema: 'public' })
@Index('UQ_province_slug', ['slug'], { unique: true })
export class Province extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  nameEn: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  nameNe: string;

  // Application identifier, not an official government code.
  @Column({ type: 'varchar', length: 120 })
  slug: string;

  @OneToMany(() => District, (district) => district.province)
  districts: District[];
}
