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
