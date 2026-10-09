import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Agente {
  @PrimaryGeneratedColumn()
  id_agente: number;
  @Column()
  id_usuario: number
  @Column()
  apellido: string
  @Column()
  telefono: string
}