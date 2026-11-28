import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agente } from './entities/agente.entity.js';
import { UsuarioModule } from '../../usuario.module.js';
import { AgenteController } from './agente.controller.js';
import { AgenteService } from './agente.service.js';
import { AuthModule } from '../../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Agente]), UsuarioModule, AuthModule],
  controllers: [AgenteController],
  providers: [AgenteService],
  exports: [AgenteService, TypeOrmModule],
})
export class AgenteModule {}
