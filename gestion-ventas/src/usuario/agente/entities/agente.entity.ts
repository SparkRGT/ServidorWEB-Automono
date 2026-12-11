import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Usuario } from '../../entities/usuario.entity.js';
import { RegistroDiario } from '../../../registro-diario/entities/registro_diario.entity.js';

@Entity('agentes')
export class Agente {
  @PrimaryGeneratedColumn()
  id_agente: number;

  @Column()
  apellido: string;

  @Column()
  telefono: string;

  @OneToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Relation<Usuario>;

  @OneToMany(() => RegistroDiario, (registro) => registro.agente)
  registros: Relation<RegistroDiario>[];
}
