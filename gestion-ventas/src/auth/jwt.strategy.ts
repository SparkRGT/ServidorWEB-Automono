import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';

export interface AuthenticatedUser {
  userId: number;
  rol: RolUsuario;
}

interface JwtPayload {
  sub: number;
  rol: RolUsuario;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (
      !Number.isInteger(payload.sub) ||
      !Object.values(RolUsuario).includes(payload.rol)
    ) {
      throw new UnauthorizedException();
    }
    return { userId: payload.sub, rol: payload.rol };
  }
}
