import { Entity } from 'typeorm';
import { BaseEntity } from '../../../../shared/entity/baseEntity';

@Entity({ name: 'address', schema: 'public' })
export class Address extends BaseEntity {}
