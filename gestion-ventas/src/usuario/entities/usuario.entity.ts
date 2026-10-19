import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum RolUsuario {
  AGENTE = 'AGENTE',
  SUPERVISOR = 'SUPERVISOR',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id_usuario: number;

  @Column({ unique: true })
  email: string;

  @Column()
  nombre: string;

  @Column({ select: false })
  password: string;

  @Column({
    type: 'enum',
    enum: RolUsuario,
    default: RolUsuario.AGENTE,
  })
  rol: RolUsuario;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
