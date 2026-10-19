import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AgenteService } from '../usuario/agente/agente.service.js';
import { RegistroDiarioService } from './registro-diario.service.js';
import { RegistroDiario } from './entities/registro_diario.entity.js';

describe('RegistroDiarioService', () => {
  let service: RegistroDiarioService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegistroDiarioService,
        {
          provide: getRepositoryToken(RegistroDiario),
          useValue: {
            create: vi.fn(),
            save: vi.fn(),
            findOne: vi.fn(),
            find: vi.fn(),
            remove: vi.fn(),
          },
        },
        {
          provide: AgenteService,
          useValue: { findOne: () => ({ id_agente: 1 }) },
        },
      ],
    }).compile();

    service = module.get<RegistroDiarioService>(RegistroDiarioService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
