import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CreateRegistroDiarioDto } from './dto/create-registro-diario.dto.js';
import { UpdateRegistroDiarioDto } from './dto/update-registro-diario.dto.js';
import { RegistroDiarioService } from './registro-diario.service.js';
import { GastosService } from '../gastos/gastos.service.js';
import { QueryRegistroDto } from './dto/query-registro.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AgenteOwnershipGuard } from '../auth/agente-ownership.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/jwt.strategy.js';
import { ApiAuthErrors } from '../common/decorators/api-auth-errors.decorator.js';

@ApiTags('Registros diarios')
@ApiBearerAuth()
@Controller('registro-diario')
export class RegistroDiarioController {
  constructor(
    private readonly registroDiarioService: RegistroDiarioService,
    private readonly gastosService: GastosService,
  ) {}

  @Get(':id/gastos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar gastos de un registro propio o autorizado' })
  @ApiAuthErrors()
  findExpenses(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.gastosService.findByRegistro(id, request.user);
  }

  @Post('agente/:idAgente')
  @UseGuards(JwtAuthGuard, RolesGuard, AgenteOwnershipGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Crear registro diario para un agente autorizado' })
  @ApiAuthErrors()
  @ApiResponse({ status: 201, description: 'Registro creado' })
  @ApiResponse({
    status: 403,
    description: 'El agente indicado no está autorizado',
  })
  createAsAgent(
    @Param('idAgente', ParseIntPipe) idAgente: number,
    @Body() dto: CreateRegistroDiarioDto,
  ) {
    return this.registroDiarioService.createForAgent(idAgente, dto);
  }

  @Get('agente/:idAgente')
  @UseGuards(JwtAuthGuard, RolesGuard, AgenteOwnershipGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar registros propios o autorizados' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Registros ordenados por fecha' })
  findOwnRecords(@Param('idAgente', ParseIntPipe) idAgente: number) {
    return this.registroDiarioService.findByAgentOrThrow(idAgente);
  }

  @Patch('agente/:idAgente/:idRegistro')
  @UseGuards(JwtAuthGuard, RolesGuard, AgenteOwnershipGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Actualizar registro propio o autorizado' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Registro actualizado' })
  updateOwnRecord(
    @Param('idAgente', ParseIntPipe) idAgente: number,
    @Param('idRegistro', ParseIntPipe) idRegistro: number,
    @Body() dto: UpdateRegistroDiarioDto,
  ) {
    return this.registroDiarioService.updateOwn(idAgente, idRegistro, dto);
  }

  @Get('supervisor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar registros con filtros y paginación' })
  @ApiAuthErrors()
  @ApiResponse({
    status: 200,
    description: 'Registros y metadatos de paginación',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['fecha', 'totalVentas'] })
  @ApiQuery({ name: 'order', required: false, enum: ['ASC', 'DESC'] })
  @ApiQuery({ name: 'search', required: false, example: 'reunión' })
  @ApiQuery({
    name: 'fechaDesde',
    required: false,
    type: String,
    example: '2026-01-01',
  })
  @ApiQuery({
    name: 'fechaHasta',
    required: false,
    type: String,
    example: '2026-01-31',
  })
  @ApiQuery({ name: 'id_agente', required: false, type: Number, example: 4 })
  findAllAsSupervisor(@Query() query: QueryRegistroDto) {
    return this.registroDiarioService.findAll(query);
  }

  @Patch('supervisor/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Actualizar cualquier registro (supervisor)' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Registro actualizado' })
  updateAsSupervisor(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRegistroDiarioDto,
  ) {
    return this.registroDiarioService.updateAsSupervisor(id, dto);
  }

  @Delete('supervisor/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Eliminar registro (supervisor)' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Registro eliminado' })
  removeAsSupervisor(@Param('id', ParseIntPipe) id: number) {
    return this.registroDiarioService.remove(id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Consultar registro propio o autorizado' })
  @ApiAuthErrors()
  @ApiResponse({
    status: 200,
    description: 'Registro diario con total de gastos',
  })
  @ApiResponse({ status: 404, description: 'Registro no encontrado' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.registroDiarioService.findOne(id, request.user);
  }
}
