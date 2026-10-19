import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroDiario } from './entities/registro_diario.entity.js';
import { Gasto } from './entities/gasto.entity.js';
import { RegistroDiarioService } from './registro-diario.service.js';
import { RegistroDiarioController } from './registro-diario.controller.js';
import { AgenteModule } from '../usuario/agente/agente.module.js';
import { GastosModule } from '../gastos/gastos.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([RegistroDiario, Gasto]),
    AgenteModule,
    GastosModule,
    AuthModule,
  ],
  controllers: [RegistroDiarioController],
  providers: [RegistroDiarioService],
  exports: [RegistroDiarioService, TypeOrmModule],
})
export class RegistroDiarioModule {}
