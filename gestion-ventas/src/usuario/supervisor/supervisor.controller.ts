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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiAuthErrors } from '../../common/decorators/api-auth-errors.decorator.js';

@ApiTags('Supervisor')
@ApiBearerAuth()
@Controller('supervisor')
export class SupervisorController {
  constructor(private readonly supervisorService: SupervisorService) {}

  @Post('agentes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Crear agente (supervisor)' })
  @ApiAuthErrors()
  @ApiResponse({ status: 201, description: 'Agente creado' })
  @ApiResponse({ status: 409, description: 'Correo ya registrado' })
  createAgente(@Body() dto: CreateAgenteDto) {
    return this.supervisorService.createAgente(dto);
  }

  @Get('agentes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar agentes (supervisor)' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Lista de agentes' })
  findAgentes() {
    return this.supervisorService.findAgentes();
  }

  @Delete('agentes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Eliminar agente (supervisor)' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Agente eliminado' })
  removeAgente(@Param('id', ParseIntPipe) id: number) {
    return this.supervisorService.removeAgente(id);
  }
}
