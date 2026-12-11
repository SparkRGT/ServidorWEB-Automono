export type Rol = 'AGENTE' | 'SUPERVISOR';

export interface Sesion {
  access_token: string;
  rol: Rol;
  nombre: string;
  id_agente: number | null;
}

export interface Gasto {
  id_gasto: number;
  concepto: string;
  monto: number;
  categoria: string | null;
}

export interface Registro {
  id_registroDiario: number;
  fecha: string;
  totalVentas: number;
  descripcionVentas: string | null;
  observacion: string | null;
  id_agente: number;
  totalGastos: number;
  gastos?: Gasto[];
}

export interface PaginaRegistros {
  data: Registro[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
