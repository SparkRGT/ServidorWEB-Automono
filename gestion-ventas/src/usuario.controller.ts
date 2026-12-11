import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUsuarioDto } from './usuario/dto/create-usuario.dto.js';
import { UsuarioService } from './usuario.service.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { Roles } from './auth/roles.decorator.js';
import { RolUsuario } from './usuario/entities/usuario.entity.js';
import { ApiAuthErrors } from './common/decorators/api-auth-errors.decorator.js';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar usuario agente' })
  @ApiResponse({
    status: 201,
    description: 'Usuario creado sin exponer contraseña',
  })
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuarioService.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Listar usuarios (supervisor)' })
  @ApiAuthErrors()
  findAll() {
    return this.usuarioService.findAll();
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  @ApiOperation({ summary: 'Consultar usuario (supervisor)' })
  @ApiAuthErrors()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usuarioService.findOne(id);
  }
}
