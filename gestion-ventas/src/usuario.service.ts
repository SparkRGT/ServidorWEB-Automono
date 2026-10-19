import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Usuario, RolUsuario } from './usuario/entities/usuario.entity.js';
import type { UsuarioPublico } from './usuario/usuario-publico.interface.js';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async create(data: {
    nombre: string;
    email: string;
    password: string;
    rol?: string;
    activo?: boolean;
  }): Promise<UsuarioPublico> {
    const existing = await this.usuarioRepository.findOne({
      where: { email: data.email },
    });
    if (existing) {
      throw new ConflictException(`El email ${data.email} ya está registrado`);
    }

    const rol =
      data.rol?.toUpperCase() === 'SUPERVISOR'
        ? RolUsuario.SUPERVISOR
        : RolUsuario.AGENTE;

    const usuario = this.usuarioRepository.create({
      nombre: data.nombre,
      email: data.email,
      password: await bcrypt.hash(data.password, 10),
      rol,
    });

    return this.toPublicUser(await this.usuarioRepository.save(usuario));
  }

  async findOne(id: number): Promise<UsuarioPublico> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario ${id} no encontrado`);
    }
    return this.toPublicUser(usuario);
  }

  async findAll(): Promise<UsuarioPublico[]> {
    const usuarios = await this.usuarioRepository.find();
    return usuarios.map((usuario) => this.toPublicUser(usuario));
  }

  private toPublicUser(usuario: Usuario): UsuarioPublico {
    return {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      createdAt: usuario.createdAt,
    };
  }
}
