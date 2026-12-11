import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AgenteService } from './agente.service.js';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/roles.guard.js';
import { Roles } from '../../auth/roles.decorator.js';
import { RolUsuario } from '../entities/usuario.entity.js';
import { ApiAuthErrors } from '../../common/decorators/api-auth-errors.decorator.js';

@ApiTags('Agentes')
@ApiBearerAuth()
@Controller('agente')
export class AgenteController {
  constructor(private readonly agenteService: AgenteService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar agentes (supervisor)' })
  @ApiAuthErrors()
  findAll() {
    return this.agenteService.findAll();
  }
}
