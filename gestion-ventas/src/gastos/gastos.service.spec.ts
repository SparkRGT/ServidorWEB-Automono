import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { GastosService } from './gastos.service.js';
import { RolUsuario } from '../usuario/entities/usuario.entity.js';

describe('GastosService autorización', () => {
  const registro = {
    id_registroDiario: 12,
    agente: { usuario: { id_usuario: 7 } },
  } as any;
  const gasto = {
    id_gasto: 5,
    concepto: 'Transporte',
    monto: '4.50',
    categoria: null,
    registroDiario: registro,
  } as any;
  let gastos: GastosService;
  let gastoRepository: {
    create: jest.Mock;
    save: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };
  let registroRepository: { findOne: jest.Mock };

  beforeEach(() => {
    gastoRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    registroRepository = { findOne: jest.fn().mockResolvedValue(registro) };
    gastos = new GastosService(
      gastoRepository as any,
      registroRepository as any,
    );
  });

  const otroAgente = { userId: 8, rol: RolUsuario.AGENTE };
  const supervisor = { userId: 1, rol: RolUsuario.SUPERVISOR };

  it('permite a un supervisor crear un gasto en un registro existente', async () => {
    gastoRepository.create.mockImplementation((value) => value);
    gastoRepository.save.mockImplementation(async (value) => ({
      ...value,
      id_gasto: 9,
      registroDiario: registro,
    }));

    const result = await gastos.create(
      { concepto: 'Taxi', monto: 4.5, id_registroDiario: 12 },
      supervisor,
    );

    expect(gastoRepository.save).toHaveBeenCalled();
    expect(result).toMatchObject({
      id_gasto: 9,
      concepto: 'Taxi',
      monto: 4.5,
      id_registroDiario: 12,
    });
  });

  it('rechaza consultar un gasto inexistente', async () => {
    gastoRepository.findOne.mockResolvedValue(null);
    await expect(gastos.findOne(99, supervisor)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('impide crear gastos en registros de otro agente', async () => {
    await expect(
      gastos.create(
        { concepto: 'Taxi', monto: 4, id_registroDiario: 12 },
        otroAgente,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(gastoRepository.save).not.toHaveBeenCalled();
  });

  it('impide modificar gastos de otro agente', async () => {
    gastoRepository.findOne.mockResolvedValue(gasto);
    await expect(
      gastos.update(5, { monto: 10 }, otroAgente),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(gastoRepository.save).not.toHaveBeenCalled();
  });

  it('impide eliminar gastos de otro agente', async () => {
    gastoRepository.findOne.mockResolvedValue(gasto);
    await expect(gastos.remove(5, otroAgente)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(gastoRepository.remove).not.toHaveBeenCalled();
  });
});
