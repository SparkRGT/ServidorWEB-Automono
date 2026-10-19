import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { Agente } from './usuario/agente/entities/agente.entity.js';
import { Usuario, RolUsuario } from './usuario/entities/usuario.entity.js';
import type { UsuarioPublico } from './usuario/usuario-publico.interface.js';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) {}

  async create(data: {
    nombre: string;
    email: string;
    password: string;
    apellido: string;
    telefono: string;
  }): Promise<UsuarioPublico> {
    try {
      const usuario = await this.dataSource.transaction(async (manager) => {
        const existing = await manager.findOne(Usuario, {
          where: { email: data.email },
        });
        if (existing)
          throw new ConflictException(
            `El email ${data.email} ya está registrado`,
          );

        const saved = await manager.save(
          Usuario,
          manager.create(Usuario, {
            nombre: data.nombre,
            email: data.email,
            password: await bcrypt.hash(data.password, 10),
            rol: RolUsuario.AGENTE,
          }),
        );
        await manager.save(
          Agente,
          manager.create(Agente, {
            apellido: data.apellido,
            telefono: data.telefono,
            usuario: saved,
          }),
        );
        return saved;
      });
      return this.toPublicUser(usuario);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(
          `El email ${data.email} ya está registrado`,
        );
      }
      throw error;
    }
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

  private isUniqueViolation(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) return false;
    if ('code' in error && error.code === '23505') return true;
    const driverError = 'driverError' in error ? error.driverError : null;
    return (
      typeof driverError === 'object' &&
      driverError !== null &&
      'code' in driverError &&
      driverError.code === '23505'
    );
  }
}
