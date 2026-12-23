import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';
import { Municipality } from './municipality.entity';

@Entity({ name: 'ward', schema: 'public' })
@Index('UQ_ward_municipality_number', ['municipality', 'wardNumber'], {
  unique: true,
})
export class Ward extends BaseEntity {

  @Column({ name: 'ward_number', type: 'smallint' })
  wardNumber: number;

  // Nepali digit representation, for example १, २, ३.
  @Column({ name: 'ward_number_ne', type: 'varchar', length: 10 })
  wardNumberNe: string;

  @ManyToOne(() => Municipality, (municipality) => municipality.wards, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'municipality_id' })
  municipality: Municipality;
}
