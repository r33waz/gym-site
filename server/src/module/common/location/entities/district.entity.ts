import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';
import { Province } from './province.entity';
import { Municipality } from './municipality.entity';
@Entity({ name: 'district', schema: 'public' })
@Index('UQ_district_slug', ['slug'], { unique: true })
export class District extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  nameEn: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  nameNe: string;

  // Application identifier, not an official government code.
  @Column({ type: 'varchar', length: 120 })
  slug: string;

  @ManyToOne(() => Province, (province) => province.districts, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'province_id' })
  province: Province;

  @OneToMany(() => Municipality, (municipaliti) => municipaliti.district)
  municipalities: Municipality[];
}
