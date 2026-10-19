import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Gasto } from '../registro-diario/entities/gasto.entity.js';
import { RegistroDiario } from '../registro-diario/entities/registro_diario.entity.js';
import { CreateGastoDto } from './dto/create-gasto.dto.js';
import { UpdateGastoDto } from './dto/update-gasto.dto.js';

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

  private async findRegistroOrThrow(id: number): Promise<RegistroDiario> {
    const registro = await this.registroRepository.findOne({
      where: { id_registroDiario: id },
    });
    if (!registro) {
      throw new NotFoundException(`Registro diario ${id} no encontrado`);
    }
    return registro;
  }

  async create(dto: CreateGastoDto): Promise<GastoResponse> {
    const registroDiario = await this.findRegistroOrThrow(dto.id_registroDiario);
    const gasto = this.gastoRepository.create({
      concepto: dto.concepto,
      monto: dto.monto,
      categoria: dto.categoria ?? null,
      registroDiario,
    });
    return this.toResponse(await this.gastoRepository.save(gasto));
  }

  async findOne(id: number): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: true },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);
    return this.toResponse(gasto);
  }

  async findByRegistro(idRegistro: number): Promise<GastoResponse[]> {
    await this.findRegistroOrThrow(idRegistro);
    const gastos = await this.gastoRepository.find({
      where: { registroDiario: { id_registroDiario: idRegistro } },
      relations: { registroDiario: true },
      order: { id_gasto: 'ASC' },
    });
    return gastos.map((gasto) => this.toResponse(gasto));
  }

  async update(id: number, dto: UpdateGastoDto): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: true },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);

    if (dto.concepto !== undefined) gasto.concepto = dto.concepto;
    if (dto.monto !== undefined) gasto.monto = dto.monto;
    if (dto.categoria !== undefined) gasto.categoria = dto.categoria;
    if (dto.id_registroDiario !== undefined) {
      gasto.registroDiario = await this.findRegistroOrThrow(dto.id_registroDiario);
    }

    return this.toResponse(await this.gastoRepository.save(gasto));
  }

  async remove(id: number): Promise<GastoResponse> {
    const gasto = await this.gastoRepository.findOne({
      where: { id_gasto: id },
      relations: { registroDiario: true },
    });
    if (!gasto) throw new NotFoundException(`Gasto ${id} no encontrado`);
    const response = this.toResponse(gasto);
    await this.gastoRepository.remove(gasto);
    return response;
  }
}
