import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { CreateGastoDto } from './dto/create-gasto.dto.js';
import { UpdateGastoDto } from './dto/update-gasto.dto.js';
import { GastosService } from './gastos.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import type { AuthenticatedUser } from '../auth/jwt.strategy.js';
import { ApiAuthErrors } from '../common/decorators/api-auth-errors.decorator.js';

@ApiTags('Gastos')
@ApiBearerAuth()
@Controller('gastos')
export class GastosController {
  constructor(private readonly gastosService: GastosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Crear gasto en un registro propio o autorizado' })
  @ApiAuthErrors()
  @ApiResponse({ status: 201, description: 'Gasto creado' })
  @ApiResponse({
    status: 400,
    description: 'Concepto, monto o registro con formato inválido',
  })
  @ApiResponse({ status: 404, description: 'Registro diario no encontrado' })
  @ApiResponse({
    status: 403,
    description: 'El registro no pertenece al agente',
  })
  create(
    @Body() dto: CreateGastoDto,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.gastosService.create(dto, request.user);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Consultar gasto propio o autorizado' })
  @ApiAuthErrors()
  @ApiParam({ name: 'id', example: 1 })
  @ApiResponse({ status: 200, description: 'Detalle del gasto' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.gastosService.findOne(id, request.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Actualizar gasto propio o autorizado' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Gasto actualizado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGastoDto,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.gastosService.update(id, dto, request.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.AGENTE, RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Eliminar gasto propio o autorizado' })
  @ApiAuthErrors()
  @ApiResponse({ status: 200, description: 'Gasto eliminado' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.gastosService.remove(id, request.user);
  }
}
