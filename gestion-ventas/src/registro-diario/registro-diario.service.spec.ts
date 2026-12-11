import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AgenteService } from '../usuario/agente/agente.service.js';
import { RegistroDiarioService } from './registro-diario.service.js';
import { RegistroDiario } from './entities/registro_diario.entity.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';

describe('RegistroDiarioService', () => {
  let service: RegistroDiarioService;
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [
        RegistroDiarioService,
        {
          provide: getRepositoryToken(RegistroDiario),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: AgenteService,
          useValue: { findOne: jest.fn().mockResolvedValue({ id_agente: 1 }) },
        },
      ],
    }).compile();

    service = moduleRef.get<RegistroDiarioService>(RegistroDiarioService);
  });

  it('calcula totalGastos a partir de los gastos asociados', async () => {
    const repository = moduleRef.get(getRepositoryToken(RegistroDiario));
    repository.findOne.mockResolvedValue({
      id_registroDiario: 1,
      fecha: '2026-05-14',
      totalVentas: '100.00',
      descripcionVentas: null,
      observacion: null,
      agente: { id_agente: 2, usuario: { id_usuario: 7 } },
      gastos: [{ monto: '10.50' }, { monto: '2.25' }],
    });

    const result = await service.findOne(1, {
      userId: 7,
      rol: RolUsuario.AGENTE,
    });

    expect(result.totalGastos).toBe(12.75);
    expect(result.totalVentas).toBe(100);
  });

  it('impide consultar el registro de otro agente', async () => {
    const repository = moduleRef.get(getRepositoryToken(RegistroDiario));
    repository.findOne.mockResolvedValue({
      id_registroDiario: 1,
      fecha: '2026-05-14',
      totalVentas: '100.00',
      agente: { id_agente: 2, usuario: { id_usuario: 7 } },
      gastos: [],
    });

    await expect(
      service.findOne(1, { userId: 8, rol: RolUsuario.AGENTE }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza un registro inexistente', async () => {
    const repository = moduleRef.get(getRepositoryToken(RegistroDiario));
    repository.findOne.mockResolvedValue(null);
    await expect(
      service.findOne(99, { userId: 1, rol: RolUsuario.AGENTE }),
    ).rejects.toMatchObject({
      status: 404,
    });
  });
});
