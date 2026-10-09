import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class RegistroDiario {
  @PrimaryGeneratedColumn()
  id_registroDiario: number;
  @Column()
  fecha: Date;
  @Column()
  totalVentas: number;
  @Column()
  totalGastos: number;
  @Column()
  descripcionGastos: string;
  @Column()
  observacion: string;

}