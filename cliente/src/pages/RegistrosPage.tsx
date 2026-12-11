import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Aviso } from '../Aviso.tsx';
import { ApiError, api } from '../api.ts';
import { useAuth } from '../auth.tsx';
import type { PaginaRegistros, Registro } from '../types.ts';

function dinero(valor: number): string {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
  }).format(valor);
}

export default function RegistrosPage() {
  const { sesion, cerrar } = useAuth();
  const navigate = useNavigate();
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [cargando, setCargando] = useState(true);
  const [idConsulta, setIdConsulta] = useState('');

  useEffect(() => {
    if (!sesion) return;
    const token = sesion.access_token;
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);
      try {
        if (sesion!.rol === 'SUPERVISOR') {
          const pagina = await api<PaginaRegistros>(
            `/registro-diario/supervisor?page=${page}&limit=10`,
            { token },
          );
          if (!activo) return;
          setRegistros(pagina.data);
          setHasNext(pagina.meta.hasNext);
          setHasPrev(pagina.meta.hasPrev);
        } else if (sesion!.id_agente == null) {
          if (!activo) return;
          setRegistros([]);
          setError(
            new ApiError(
              403,
              'Esta cuenta de agente no tiene un perfil vinculado.',
            ),
          );
        } else {
          const lista = await api<Registro[]>(
            `/registro-diario/agente/${sesion!.id_agente}`,
            { token },
          );
          if (!activo) return;
          setRegistros(lista);
          setHasNext(false);
          setHasPrev(false);
        }
      } catch (caught) {
        if (!activo) return;
        if (caught instanceof ApiError && caught.status === 401) cerrar();
        setError(caught);
      } finally {
        if (activo) setCargando(false);
      }
    }

    void cargar();
    return () => {
      activo = false;
    };
  }, [sesion, page, cerrar]);

  function abrirPorId(event: FormEvent) {
    event.preventDefault();
    const id = Number(idConsulta);
    if (!Number.isInteger(id) || id < 1) return;
    navigate(`/registros/${id}`);
  }

  return (
    <main className="pagina">
      <header className="barra">
        <div>
          <h1>Registros diarios</h1>
          <p className="ayuda">
            {sesion?.nombre} · {sesion?.rol}
          </p>
        </div>
        <button type="button" className="secundario" onClick={cerrar}>
          Salir
        </button>
      </header>

      <form onSubmit={abrirPorId} className="fila">
        <label>
          Abrir registro por id
          <input
            inputMode="numeric"
            value={idConsulta}
            onChange={(event) => setIdConsulta(event.target.value)}
            placeholder="Por ejemplo, 12"
          />
        </label>
        <button type="submit">Abrir</button>
      </form>
      <p className="ayuda">
        Un id inexistente responde 404. Un registro de otro agente responde 403.
      </p>

      <Aviso error={error} />
      {cargando ? <p>Cargando registros…</p> : null}
      {!cargando && registros.length === 0 && !error ? (
        <p>No hay registros para mostrar.</p>
      ) : null}

      <ul className="lista">
        {registros.map((registro) => (
          <li key={registro.id_registroDiario}>
            <Link to={`/registros/${registro.id_registroDiario}`}>
              <strong>#{registro.id_registroDiario}</strong>
              <span>{String(registro.fecha).slice(0, 10)}</span>
              <span>Ventas {dinero(registro.totalVentas)}</span>
              <span>Gastos {dinero(registro.totalGastos)}</span>
            </Link>
          </li>
        ))}
      </ul>

      {sesion?.rol === 'SUPERVISOR' ? (
        <div className="fila">
          <button
            type="button"
            className="secundario"
            disabled={!hasPrev}
            onClick={() => setPage((actual) => actual - 1)}
          >
            Anterior
          </button>
          <span>Página {page}</span>
          <button
            type="button"
            className="secundario"
            disabled={!hasNext}
            onClick={() => setPage((actual) => actual + 1)}
          >
            Siguiente
          </button>
        </div>
      ) : null}
    </main>
  );
}
