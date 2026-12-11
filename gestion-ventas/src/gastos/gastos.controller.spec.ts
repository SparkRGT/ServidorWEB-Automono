import { Test, TestingModule } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { GastosController } from './gastos.controller.js';
import { GastosService } from './gastos.service.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';
import type { AuthenticatedUser } from '../auth/jwt.strategy.js';

describe('GastosController', () => {
  const user: AuthenticatedUser = { userId: 7, rol: RolUsuario.AGENTE };
  const gastosService = {
    create: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  let controller: GastosController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [GastosController],
      providers: [{ provide: GastosService, useValue: gastosService }],
    }).compile();
    controller = moduleRef.get(GastosController);
  });

  it('delega la creación con el DTO y la identidad autenticada', async () => {
    const dto = { concepto: 'Taxi', monto: 4, id_registroDiario: 12 };
    gastosService.create.mockResolvedValue({ id_gasto: 1 });

    await controller.create(dto, { user } as never);

    expect(gastosService.create).toHaveBeenCalledWith(dto, user);
  });

  it('delega la consulta con el identificador y la identidad autenticada', async () => {
    gastosService.findOne.mockResolvedValue({ id_gasto: 5 });

    await controller.findOne(5, { user } as never);

    expect(gastosService.findOne).toHaveBeenCalledWith(5, user);
  });
});
