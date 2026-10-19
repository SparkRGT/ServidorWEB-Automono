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
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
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
    const rol = dto.rol ?? RolUsuario.AGENTE;
    const usuario = await this.dataSource.transaction(async (manager) => {
      const existing = await manager.findOne(Usuario, {
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException(`El email ${dto.email} ya está registrado`);
      }

      const nuevoUsuario = manager.create(Usuario, {
        nombre: dto.nombre,
        email: dto.email,
        password: await bcrypt.hash(dto.password, 10),
        rol,
      });
      const guardado = await manager.save(Usuario, nuevoUsuario);

      if (rol === RolUsuario.AGENTE) {
        const agente = manager.create(Agente, {
          apellido: dto.apellido!,
          telefono: dto.telefono!,
          usuario: guardado,
        });
        await manager.save(Agente, agente);
      }

      return guardado;
    });

    return this.toPublicUser(usuario);
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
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

    return {
      access_token: await this.jwtService.signAsync({
        sub: usuario.id_usuario,
        rol: usuario.rol,
      }),
    };
  }
}
