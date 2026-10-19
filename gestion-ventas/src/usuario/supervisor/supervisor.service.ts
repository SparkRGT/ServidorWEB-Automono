import { Injectable } from '@nestjs/common';
import { CreateAgenteDto } from '../agente/dto/create-agente.dto.js';
import { AgenteService } from '../agente/agente.service.js';
import { Agente } from '../agente/entities/agente.entity.js';
import type { AgentePublico } from '../agente/agente.service.js';

@Injectable()
export class SupervisorService {
  constructor(private readonly agenteService: AgenteService) {}

  createAgente(dto: CreateAgenteDto): Promise<AgentePublico> {
    return this.agenteService.create(dto);
  }

  findAgentes(): Promise<AgentePublico[]> {
    return this.agenteService.findAll();
  }

  removeAgente(id: number): Promise<Agente> {
    return this.agenteService.remove(id);
  }
}
