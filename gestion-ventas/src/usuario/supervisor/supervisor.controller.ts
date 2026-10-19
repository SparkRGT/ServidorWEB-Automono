import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateAgenteDto } from '../agente/dto/create-agente.dto.js';
import { SupervisorService } from './supervisor.service.js';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { Roles } from '../../auth/roles.decorator.js';
import { RolUsuario } from '../entities/usuario.entity.js';

@Controller('supervisor')
export class SupervisorController {
  constructor(private readonly supervisorService: SupervisorService) {}

  @Post('agentes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  createAgente(@Body() dto: CreateAgenteDto) {
    return this.supervisorService.createAgente(dto);
  }

  @Get('agentes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  findAgentes() {
    return this.supervisorService.findAgentes();
  }

  @Delete('agentes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  removeAgente(@Param('id', ParseIntPipe) id: number) {
    return this.supervisorService.removeAgente(id);
  }

}
