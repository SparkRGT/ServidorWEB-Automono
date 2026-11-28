import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AgenteService } from '../usuario/agente/agente.service.js';
import { RegistroDiario } from './entities/registro_diario.entity.js';
import { CreateRegistroDiarioDto } from './dto/create-registro-diario.dto.js';
import { UpdateRegistroDiarioDto } from './dto/update-registro-diario.dto.js';
import { QueryRegistroDto } from './dto/query-registro.dto.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import type { AuthenticatedUser } from '../auth/jwt.strategy.js';

export interface PaginatedRegistroDiarioResponse {
  data: RegistroDiarioResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface RegistroDiarioResponse {
  id_registroDiario: number;
  fecha: string;
  totalVentas: number;
  descripcionVentas: string | null;
  observacion: string | null;
  id_agente: number;
  totalGastos: number;
  gastos?: any[];
  agente?: any;
}

@Injectable()
export class RegistroDiarioService {
  constructor(
    @InjectRepository(RegistroDiario)
    private readonly registroDiarioRepository: Repository<RegistroDiario>,
    private readonly agenteService: AgenteService,
  ) {}

  private mapToResponse(registro: RegistroDiario): RegistroDiarioResponse {
    const totalGastos = (registro.gastos || []).reduce(
      (sum, gasto) => sum + Number(gasto.monto || 0),
      0,
    );

    return {
      id_registroDiario: registro.id_registroDiario,
      fecha: registro.fecha,
      totalVentas: Number(registro.totalVentas || 0),
      descripcionVentas: registro.descripcionVentas,
      observacion: registro.observacion,
      id_agente: registro.agente?.id_agente,
      totalGastos: Number(totalGastos.toFixed(2)),
      gastos: registro.gastos,
      agente: registro.agente,
    };
  }

  async createForAgent(
    idAgente: number,
    dto: CreateRegistroDiarioDto,
  ): Promise<RegistroDiarioResponse> {
    const agente = await this.agenteService.findOne(idAgente);

    const nuevoRegistro = this.registroDiarioRepository.create({
      fecha: dto.fecha,
      totalVentas: dto.totalVentas,
      descripcionVentas: dto.descripcionVentas,
      observacion: dto.observacion,
      agente,
    });

    const saved = await this.registroDiarioRepository.save(nuevoRegistro);
    return this.mapToResponse({ ...saved, gastos: [], agente });
  }

  async findByAgentOrThrow(
    idAgente: number,
  ): Promise<RegistroDiarioResponse[]> {
    await this.agenteService.findOne(idAgente);
    return this.findByAgent(idAgente);
  }

  async findByAgent(idAgente: number): Promise<RegistroDiarioResponse[]> {
    const registros = await this.registroDiarioRepository.find({
      where: { agente: { id_agente: idAgente } },
      relations: { gastos: true, agente: { usuario: true } },
      order: { fecha: 'DESC' },
    });
    return registros.map((r) => this.mapToResponse(r));
  }

  async findOne(
    id: number,
    user: AuthenticatedUser,
  ): Promise<RegistroDiarioResponse> {
    const registro = await this.registroDiarioRepository.findOne({
      where: { id_registroDiario: id },
      relations: { gastos: true, agente: { usuario: true } },
    });
    if (!registro) {
      throw new NotFoundException(`Registro diario ${id} no encontrado`);
    }
    if (
      user.rol !== RolUsuario.SUPERVISOR &&
      registro.agente?.usuario?.id_usuario !== user.userId
    ) {
      throw new ForbiddenException(
        'No puedes consultar registros de otro agente',
      );
    }
    return this.mapToResponse(registro);
  }

  async findAll(
    query: QueryRegistroDto = new QueryRegistroDto(),
  ): Promise<PaginatedRegistroDiarioResponse> {
    const {
      page,
      limit,
      sortBy,
      order,
      search,
      fechaDesde,
      fechaHasta,
      id_agente,
    } = query;
    const queryBuilder = this.registroDiarioRepository
      .createQueryBuilder('registro')
      .leftJoinAndSelect('registro.gastos', 'gasto')
      .leftJoinAndSelect('registro.agente', 'agente');

    if (search?.trim()) {
      queryBuilder.andWhere(
        '(registro.observacion ILIKE :search OR registro.descripcionVentas ILIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }
    if (fechaDesde) {
      queryBuilder.andWhere('registro.fecha >= :fechaDesde', { fechaDesde });
    }
    if (fechaHasta) {
      queryBuilder.andWhere('registro.fecha <= :fechaHasta', { fechaHasta });
    }
    if (id_agente !== undefined) {
      queryBuilder.andWhere('agente.id_agente = :id_agente', { id_agente });
    }

    const [registros, total] = await queryBuilder
      .orderBy(`registro.${sortBy}`, order)
      .addOrderBy('registro.id_registroDiario', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      data: registros.map((registro) => this.mapToResponse(registro)),
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async updateOwn(
    idAgente: number,
    idRegistro: number,
    dto: UpdateRegistroDiarioDto,
  ): Promise<RegistroDiarioResponse> {
    await this.agenteService.findOne(idAgente);

    const registro = await this.registroDiarioRepository.findOne({
      where: { id_registroDiario: idRegistro },
      relations: { gastos: true, agente: true },
    });

    if (!registro) {
      throw new NotFoundException(
        `Registro diario ${idRegistro} no encontrado`,
      );
    }

    if (registro.agente?.id_agente !== idAgente) {
      throw new NotFoundException(
        `Registro diario ${idRegistro} no pertenece al agente`,
      );
    }

    if (dto.totalVentas !== undefined) registro.totalVentas = dto.totalVentas;
    if (dto.descripcionVentas !== undefined)
      registro.descripcionVentas = dto.descripcionVentas;
    if (dto.observacion !== undefined) registro.observacion = dto.observacion;
    if (dto.fecha !== undefined) registro.fecha = dto.fecha;

    const saved = await this.registroDiarioRepository.save(registro);
    return this.mapToResponse(saved);
  }

  async updateAsSupervisor(
    id: number,
    dto: UpdateRegistroDiarioDto,
  ): Promise<RegistroDiarioResponse> {
    const registro = await this.registroDiarioRepository.findOne({
      where: { id_registroDiario: id },
      relations: { gastos: true, agente: true },
    });

    if (!registro) {
      throw new NotFoundException(`Registro diario ${id} no encontrado`);
    }

    if (dto.totalVentas !== undefined) registro.totalVentas = dto.totalVentas;
    if (dto.descripcionVentas !== undefined)
      registro.descripcionVentas = dto.descripcionVentas;
    if (dto.observacion !== undefined) registro.observacion = dto.observacion;
    if (dto.fecha !== undefined) registro.fecha = dto.fecha;

    const saved = await this.registroDiarioRepository.save(registro);
    return this.mapToResponse(saved);
  }

  async remove(id: number): Promise<RegistroDiarioResponse> {
    const registro = await this.registroDiarioRepository.findOne({
      where: { id_registroDiario: id },
      relations: { gastos: true, agente: true },
    });

    if (!registro) {
      throw new NotFoundException(`Registro diario ${id} no encontrado`);
    }

    const response = this.mapToResponse(registro);
    await this.registroDiarioRepository.remove(registro);
    return response;
  }
}
