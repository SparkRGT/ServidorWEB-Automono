import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Agente } from './entities/agente.entity.js';
import { RolUsuario, Usuario } from '../entities/usuario.entity.js';
import type { UsuarioPublico } from '../usuario-publico.interface.js';

export interface AgentePublico {
  id_agente: number;
  apellido: string;
  telefono: string;
  usuario: UsuarioPublico;
}

@Injectable()
export class AgenteService {
  constructor(
    @InjectRepository(Agente)
    private readonly agenteRepository: Repository<Agente>,
    private readonly dataSource: DataSource,
  ) {}

  async create(data: {
    nombre: string;
    apellido: string;
    telefono: string;
    email: string;
    password: string;
  }): Promise<AgentePublico> {
    try {
      const agente = await this.dataSource.transaction(async (manager) => {
        const existing = await manager.findOne(Usuario, {
          where: { email: data.email },
        });
        if (existing) {
          throw new ConflictException(
            `El email ${data.email} ya está registrado`,
          );
        }
        const usuario = await manager.save(
          Usuario,
          manager.create(Usuario, {
            nombre: data.nombre,
            email: data.email,
            password: await bcrypt.hash(data.password, 10),
            rol: RolUsuario.AGENTE,
          }),
        );
        const agente = manager.create(Agente, {
          apellido: data.apellido,
          telefono: data.telefono,
          usuario,
        });
        return manager.save(Agente, agente);
      });
      return this.toPublicAgent(agente);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(
          `El email ${data.email} ya está registrado`,
        );
      }
      throw error;
    }
  }

  async findOne(id: number): Promise<Agente> {
    const agente = await this.agenteRepository.findOne({
      where: { id_agente: id },
      relations: { usuario: true },
    });
    if (!agente) {
      throw new NotFoundException(`Agente ${id} no encontrado`);
    }
    return agente;
  }

  async findAll(): Promise<AgentePublico[]> {
    const agentes = await this.agenteRepository.find({
      relations: { usuario: true },
    });
    return agentes.map((agente) => this.toPublicAgent(agente));
  }

  async remove(id: number): Promise<Agente> {
    const agente = await this.findOne(id);
    return this.agenteRepository.remove(agente);
  }

  private toPublicAgent(agente: Agente): AgentePublico {
    return {
      id_agente: agente.id_agente,
      apellido: agente.apellido,
      telefono: agente.telefono,
      usuario: {
        id_usuario: agente.usuario.id_usuario,
        nombre: agente.usuario.nombre,
        email: agente.usuario.email,
        rol: agente.usuario.rol,
        createdAt: agente.usuario.createdAt,
      },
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
