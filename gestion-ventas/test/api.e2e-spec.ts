import {
  Controller,
  Get,
  INestApplication,
  Injectable,
  UnauthorizedException,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../src/auth/jwt.strategy.js';
import { Roles } from '../src/auth/roles.decorator.js';
import { RolesGuard } from '../src/auth/roles.guard.js';
import { ApiExceptionFilter } from '../src/common/filters/api-exception.filter.js';
import { GastosController } from '../src/gastos/gastos.controller.js';
import { GastosService } from '../src/gastos/gastos.service.js';
import { RolUsuario } from '../src/usuario/entities/usuario.entity.js';

@Injectable()
class FixtureJwtGuard extends JwtAuthGuard {
  canActivate(context: Parameters<JwtAuthGuard['canActivate']>[0]): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException();
    if (token === 'agente-token') {
      request.user = { userId: 10, rol: RolUsuario.AGENTE };
      return true;
    }
    if (token === 'supervisor-token') {
      request.user = { userId: 1, rol: RolUsuario.SUPERVISOR };
      return true;
    }
    throw new UnauthorizedException();
  }
}

@ApiTags('Pruebas E2E')
@ApiBearerAuth()
@Controller('e2e')
class AuthorizationFixtureController {
  @Get('supervisor')
  @UseGuards(FixtureJwtGuard, RolesGuard)
  @Roles(RolUsuario.SUPERVISOR)
  supervisorOnly() {
    return { access: 'supervisor' };
  }
}

describe('API HTTP (e2e)', () => {
  let app: INestApplication<App>;
  const authService = {
    login: vi.fn().mockResolvedValue({ access_token: 'agente-token' }),
    register: vi.fn(),
  };
  const gastosService = {
    create: vi.fn().mockImplementation((dto) => ({
      id_gasto: 21,
      concepto: dto.concepto,
      monto: dto.monto,
      categoria: dto.categoria ?? null,
      id_registroDiario: dto.id_registroDiario,
    })),
    findOne: vi.fn(),
    findByRegistro: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      controllers: [
        AuthController,
        GastosController,
        AuthorizationFixtureController,
      ],
      providers: [
        RolesGuard,
        { provide: AuthService, useValue: authService },
        { provide: GastosService, useValue: gastosService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(FixtureJwtGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new ApiExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => app.close());
  beforeEach(() => vi.clearAllMocks());

  it('rechaza credenciales con formato inválido antes del servicio', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'mal', password: '123' })
      .expect(400);
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('atiende login HTTP y devuelve el access token', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'agente@empresa.com', password: 'ClaveSegura123' })
      .expect(201)
      .expect({ access_token: 'agente-token' });
    expect(authService.login).toHaveBeenCalledWith({
      email: 'agente@empresa.com',
      password: 'ClaveSegura123',
    });
  });

  it('responde 401 en una ruta protegida sin token', async () => {
    const response = await request(app.getHttpServer())
      .post('/gastos')
      .send({})
      .expect(401);
    expect(response.body).toMatchObject({ statusCode: 401, path: '/gastos' });
  });

  it('responde 403 cuando un agente intenta una ruta de supervisor', async () => {
    await request(app.getHttpServer())
      .get('/e2e/supervisor')
      .set('Authorization', 'Bearer agente-token')
      .expect(403);
  });

  it('permite al agente crear un gasto válido', async () => {
    await request(app.getHttpServer())
      .post('/gastos')
      .set('Authorization', 'Bearer agente-token')
      .send({
        concepto: 'Transporte al cliente',
        monto: 8.5,
        id_registroDiario: 3,
      })
      .expect(201)
      .expect({
        id_gasto: 21,
        concepto: 'Transporte al cliente',
        monto: 8.5,
        categoria: null,
        id_registroDiario: 3,
      });
    expect(gastosService.create).toHaveBeenCalledWith(
      { concepto: 'Transporte al cliente', monto: 8.5, id_registroDiario: 3 },
      { userId: 10, rol: RolUsuario.AGENTE },
    );
  });
});
