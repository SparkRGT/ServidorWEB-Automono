import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gasto } from '../registro-diario/entities/gasto.entity.js';
import { RegistroDiario } from '../registro-diario/entities/registro_diario.entity.js';
import { GastosController } from './gastos.controller.js';
import { GastosService } from './gastos.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Gasto, RegistroDiario]), AuthModule],
  controllers: [GastosController],
  providers: [GastosService],
  exports: [GastosService],
})
export class GastosModule {}
