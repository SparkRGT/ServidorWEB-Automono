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
  UseGuards,
} from '@nestjs/common';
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

@Controller('registro-diario')
export class RegistroDiarioController {
  constructor(
    private readonly registroDiarioService: RegistroDiarioService,
    private readonly gastosService: GastosService,
  ) {}

  @Get(':id/gastos')
  findExpenses(@Param('id', ParseIntPipe) id: number) {
    return this.gastosService.findByRegistro(id);
  }

  @Post('agente/:idAgente')
  @UseGuards(JwtAuthGuard, AgenteOwnershipGuard)
  createAsAgent(
    @Param('idAgente', ParseIntPipe) idAgente: number,
    @Body() dto: CreateRegistroDiarioDto,
  ) {
    return this.registroDiarioService.createForAgent(idAgente, dto);
  }

  @Get('agente/:idAgente')
  findOwnRecords(@Param('idAgente', ParseIntPipe) idAgente: number) {
    return this.registroDiarioService.findByAgentOrThrow(idAgente);
  }

  @Patch('agente/:idAgente/:idRegistro')
  @UseGuards(JwtAuthGuard, AgenteOwnershipGuard)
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
  findAllAsSupervisor(@Query() query: QueryRegistroDto) {
    return this.registroDiarioService.findAll(query);
  }

  @Patch('supervisor/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  updateAsSupervisor(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRegistroDiarioDto,
  ) {
    return this.registroDiarioService.updateAsSupervisor(id, dto);
  }

  @Delete('supervisor/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  removeAsSupervisor(@Param('id', ParseIntPipe) id: number) {
    return this.registroDiarioService.remove(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.registroDiarioService.findOne(id);
  }
}
