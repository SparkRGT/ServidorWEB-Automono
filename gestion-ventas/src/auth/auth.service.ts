import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { Agente } from '../usuario/agente/entities/agente.entity.js';
import { RolUsuario, Usuario } from '../usuario/entities/usuario.entity.js';
import type { UsuarioPublico } from '../usuario/usuario-publico.interface.js';
import { LoginDto } from './dto/login.dto.js';
import { LoginResponseDto } from './dto/login-response.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Agente)
    private readonly agenteRepository: Repository<Agente>,
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
  ) {}

  private toPublicUser(usuario: Usuario): UsuarioPublico {
    return {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      createdAt: usuario.createdAt,
    };
  }

  async register(dto: RegisterDto): Promise<UsuarioPublico> {
    try {
      const usuario = await this.dataSource.transaction(async (manager) => {
        const existing = await manager.findOne(Usuario, {
          where: { email: dto.email },
        });
        if (existing) {
          throw new ConflictException(
            `El email ${dto.email} ya está registrado`,
          );
        }

        const nuevoUsuario = manager.create(Usuario, {
          nombre: dto.nombre,
          email: dto.email,
          password: await bcrypt.hash(dto.password, 10),
          rol: RolUsuario.AGENTE,
        });
        const guardado = await manager.save(Usuario, nuevoUsuario);

        const agente = manager.create(Agente, {
          apellido: dto.apellido!,
          telefono: dto.telefono!,
          usuario: guardado,
        });
        await manager.save(Agente, agente);

        return guardado;
      });
      return this.toPublicUser(usuario);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(`El email ${dto.email} ya está registrado`);
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const usuario = await this.usuarioRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('usuario.email = :email', { email: dto.email })
      .getOne();

    const passwordValido = usuario
      ? await bcrypt.compare(dto.password, usuario.password)
      : false;
    if (!usuario || !passwordValido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const agente = await this.agenteRepository.findOne({
      where: { usuario: { id_usuario: usuario.id_usuario } },
    });

    return {
      access_token: await this.jwtService.signAsync({
        sub: usuario.id_usuario,
        rol: usuario.rol,
      }),
      rol: usuario.rol,
      nombre: usuario.nombre,
      id_agente: agente?.id_agente ?? null,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) return false;
    if ('code' in error && error.code === '23505') return true;
    return (
      'driverError' in error && this.hasPostgresUniqueCode(error.driverError)
    );
  }

  private hasPostgresUniqueCode(value: unknown): boolean {
    return (
      typeof value === 'object' &&
      value !== null &&
      'code' in value &&
      value.code === '23505'
    );
  }
}
