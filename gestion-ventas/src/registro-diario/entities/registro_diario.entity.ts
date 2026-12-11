import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Agente } from '../../usuario/agente/entities/agente.entity.js';
import { Gasto } from './gasto.entity.js';
import { ColumnNumericTransformer } from '../../common/transformers/column-numeric.transformer.js';

@Entity('registros_diarios')
export class RegistroDiario {
  @PrimaryGeneratedColumn()
  id_registroDiario: number;

  @Column({ type: 'date' })
  fecha: string;

  @Column('decimal', {
    precision: 12,
    scale: 2,
    transformer: new ColumnNumericTransformer(),
  })
  totalVentas: number;

  @Column({ type: 'text', nullable: true })
  descripcionVentas: string | null;

  @Column({ type: 'text', nullable: true })
  observacion: string | null;

  @ManyToOne(() => Agente, (a) => a.registros, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'id_agente' })
  agente: Relation<Agente>;

  @OneToMany(() => Gasto, (g) => g.registroDiario)
  gastos: Relation<Gasto>[];
}
