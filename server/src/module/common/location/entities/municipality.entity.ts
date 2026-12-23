import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';
import { District } from './district.entity';
import { Ward } from './ward.entity';

@Entity({ name: 'municipality', schema: 'public' })
@Index('UQ_municipality_district_slug', ['district', 'slug'], {
  unique: true,
})
export class Municipality extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  nameEn: string;

  @Column({ type: 'varchar', length: 100 })
  nameNe: string;

  @Column({ type: 'varchar', length: 140 })
  slug: string;

  @Column({ type: 'varchar', length: 50 })
  type: string;

  @Column({ type: 'varchar', length: 50 })
  typeNe: string;

  @Column({ type: 'int' })
  wardCount: number;

  @ManyToOne(() => District, (district) => district.municipalities, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'district_id' })
  district: District;

  @OneToMany(() => Ward, (ward) => ward.municipality)
  wards: Ward[];
}
