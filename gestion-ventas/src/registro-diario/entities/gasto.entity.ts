import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { RegistroDiario } from './registro_diario.entity.js';
import { ColumnNumericTransformer } from '../../common/transformers/column-numeric.transformer.js';

@Entity('gastos')
export class Gasto {
  @PrimaryGeneratedColumn()
  id_gasto: number;

  @Column()
  concepto: string;

  @Column('decimal', {
    precision: 12,
    scale: 2,
    transformer: new ColumnNumericTransformer(),
  })
  monto: number;

  @Column({ type: 'varchar', nullable: true })
  categoria: string | null;

  @ManyToOne(() => RegistroDiario, (r) => r.gastos, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'id_registroDiario' })
  registroDiario: Relation<RegistroDiario>;
}
