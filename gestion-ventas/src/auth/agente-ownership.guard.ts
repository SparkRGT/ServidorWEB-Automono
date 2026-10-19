import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agente } from '../usuario/agente/entities/agente.entity.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import type { AuthenticatedUser } from './jwt.strategy.js';

@Injectable()
export class AgenteOwnershipGuard implements CanActivate {
  constructor(
    @InjectRepository(Agente)
    private readonly agenteRepository: Repository<Agente>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      user: AuthenticatedUser;
      params: { idAgente?: string };
    }>();
    if (request.user.rol === RolUsuario.SUPERVISOR) return true;

    const idAgente = Number(request.params.idAgente);
    const agente = await this.agenteRepository.findOne({
      where: {
        id_agente: idAgente,
        usuario: { id_usuario: request.user.userId },
      },
    });
    if (!agente) {
      throw new ForbiddenException('No puedes operar sobre otro agente');
    }
    return true;
  }
}
