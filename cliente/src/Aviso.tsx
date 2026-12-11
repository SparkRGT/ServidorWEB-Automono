import { ApiError } from './api.ts';

const TITULOS: Record<number, string> = {
  400: 'Datos inválidos',
  401: 'No autorizado',
  403: 'Permiso denegado',
  404: 'No encontrado',
};

export function Aviso({ error }: { error: unknown }) {
  if (!error) return null;
  const status = error instanceof ApiError ? error.status : 0;
  const titulo = TITULOS[status] ?? 'No se pudo completar la acción';
  const detalle = error instanceof Error ? error.message : 'Error inesperado';
  return (
    <p className="aviso" role="alert">
      <strong>
        {status > 0 ? `${status} · ${titulo}` : titulo}
      </strong>
      <span>{detalle}</span>
    </p>
  );
}
