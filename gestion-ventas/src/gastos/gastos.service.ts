import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Gasto } from '../registro-diario/entities/gasto.entity.js';
import { RegistroDiario } from '../registro-diario/entities/registro_diario.entity.js';
import { CreateGastoDto } from './dto/create-gasto.dto.js';
import { UpdateGastoDto } from './dto/update-gasto.dto.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import type { AuthenticatedUser } from '../auth/jwt.strategy.js';

export interface GastoResponse {
  id_gasto: number;
  concepto: string;
  monto: number;
  categoria: string | null;
  id_registroDiario: number;
}

@Injectable()
export class GastosService {
  constructor(
    @InjectRepository(Gasto)
    private readonly gastoRepository: Repository<Gasto>,
    @InjectRepository(RegistroDiario)
    private readonly registroRepository: Repository<RegistroDiario>,
  ) {}

  private toResponse(gasto: Gasto): GastoResponse {
    return {
      id_gasto: gasto.id_gasto,
      concepto: gasto.concepto,
      monto: Number(gasto.monto),
      categoria: gasto.categoria,
      id_registroDiario: gasto.registroDiario.id_registroDiario,
    };
  }

  private async assertRegistroAccess(
    idRegistro: number,
    user: AuthenticatedUser,
  ) {
    const registro = await this.registroRepository.findOne({
      where: { id_registroDiario: idRegistro },
      relations: { agente: { usuario: true } },
    });
    if (!registro)
      throw new NotFoundException(
        `Registro diario ${idRegistro} no encontrado`,
      );
    if (
      user.rol !== RolUsuario.SUPERVISOR &&
      registro.agente?.usuario?.id_usuario !== user.userId
    ) {
      throw new ForbiddenException(
        'No puedes operar sobre gastos de otro agente',
      );
    }
    return registro;
  }

  async create(
    dto: CreateGastoDto,
    user: AuthenticatedUser,
  ): Promise<GastoResponse> {
    const registroDiario = await this.assertRegistroAccess(
      dto.id_registroDiario,
      user,
    );
    const gasto = this.gastoRepository.create({
      concepto: dto.concepto,
      monto: dto.monto,
      categoria: dto.categoria ?? null,
      registroDiario,
    });
    return this.toResponse(await this.gastoRepository.save(gasto));
  }

  async findOne(id: number, user: AuthenticatedUser): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: { agente: { usuario: true } } },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);
    if (
      user.rol !== RolUsuario.SUPERVISOR &&
      gasto.registroDiario.agente?.usuario?.id_usuario !== user.userId
    ) {
      throw new ForbiddenException('No puedes consultar gastos de otro agente');
    }
    return this.toResponse(gasto);
  }

  async findByRegistro(
    idRegistro: number,
    user: AuthenticatedUser,
  ): Promise<GastoResponse[]> {
    await this.assertRegistroAccess(idRegistro, user);
    const gastos = await this.gastoRepository.find({
      where: { registroDiario: { id_registroDiario: idRegistro } },
      relations: { registroDiario: true },
      order: { id_gasto: 'ASC' },
    });
    return gastos.map((gasto) => this.toResponse(gasto));
  }

  async update(
    id: number,
    dto: UpdateGastoDto,
    user: AuthenticatedUser,
  ): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: { agente: { usuario: true } } },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);
    if (
      user.rol !== RolUsuario.SUPERVISOR &&
      gasto.registroDiario.agente?.usuario?.id_usuario !== user.userId
    ) {
      throw new ForbiddenException('No puedes modificar gastos de otro agente');
    }

    if (dto.concepto !== undefined) gasto.concepto = dto.concepto;
    if (dto.monto !== undefined) gasto.monto = dto.monto;
    if (dto.categoria !== undefined) gasto.categoria = dto.categoria;
    if (dto.id_registroDiario !== undefined) {
      gasto.registroDiario = await this.assertRegistroAccess(
        dto.id_registroDiario,
        user,
      );
    }

    return this.toResponse(await this.gastoRepository.save(gasto));
  }

  async remove(id: number, user: AuthenticatedUser): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: { agente: { usuario: true } } },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);
    if (
      user.rol !== RolUsuario.SUPERVISOR &&
      gasto.registroDiario.agente?.usuario?.id_usuario !== user.userId
    ) {
      throw new ForbiddenException('No puedes eliminar gastos de otro agente');
    }
    const response = this.toResponse(gasto);
    await this.gastoRepository.remove(gasto);
    return response;
  }
}
