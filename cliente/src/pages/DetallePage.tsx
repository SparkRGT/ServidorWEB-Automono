import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Aviso } from '../Aviso.tsx';
import { ApiError, api } from '../api.ts';
import { useAuth } from '../auth.tsx';
import type { Registro } from '../types.ts';

function dinero(valor: number): string {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
  }).format(valor);
}

export default function DetallePage() {
  const { id } = useParams();
  const { sesion, cerrar } = useAuth();
  const [registro, setRegistro] = useState<Registro | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [avisoFormulario, setAvisoFormulario] = useState<unknown>(null);
  const [cargando, setCargando] = useState(true);
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [observacion, setObservacion] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!sesion || !id) return;
    const token = sesion.access_token;
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);
      setRegistro(null);
      try {
        const data = await api<Registro>(`/registro-diario/${id}`, { token });
        if (!activo) return;
        setRegistro(data);
        setObservacion(data.observacion ?? '');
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
  }, [sesion, id, cerrar]);

  async function crearGasto(event: FormEvent) {
    event.preventDefault();
    if (!sesion || !registro) return;
    setGuardando(true);
    setAvisoFormulario(null);
    try {
      await api('/gastos', {
        method: 'POST',
        token: sesion.access_token,
        body: {
          concepto,
          monto: Number(monto),
          id_registroDiario: registro.id_registroDiario,
          ...(categoria.trim() ? { categoria: categoria.trim() } : {}),
        },
      });
      const actualizado = await api<Registro>(
        `/registro-diario/${registro.id_registroDiario}`,
        { token: sesion.access_token },
      );
      setRegistro(actualizado);
      setConcepto('');
      setMonto('');
      setCategoria('');
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) cerrar();
      setAvisoFormulario(caught);
    } finally {
      setGuardando(false);
    }
  }

  async function guardarObservacion(event: FormEvent) {
    event.preventDefault();
    if (!sesion || !registro) return;
    setGuardando(true);
    setAvisoFormulario(null);
    try {
      const actualizado = await api<Registro>(
        `/registro-diario/supervisor/${registro.id_registroDiario}`,
        {
          method: 'PATCH',
          token: sesion.access_token,
          body: { observacion },
        },
      );
      setRegistro(actualizado);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) cerrar();
      setAvisoFormulario(caught);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="pagina">
      <p>
        <Link to="/registros">Volver al listado</Link>
      </p>
      <h1>Registro {id}</h1>
      {cargando ? <p>Cargando detalle…</p> : null}
      <Aviso error={error} />

      {registro ? (
        <>
          <section className="panel datos">
            <p>Fecha: {String(registro.fecha).slice(0, 10)}</p>
            <p>Agente: {registro.id_agente}</p>
            <p>Ventas: {dinero(registro.totalVentas)}</p>
            <p>Gastos: {dinero(registro.totalGastos)}</p>
            <p>Descripción: {registro.descripcionVentas || 'Sin descripción'}</p>
            <p>Observación: {registro.observacion || 'Sin observación'}</p>
          </section>

          <h2>Gastos</h2>
          {registro.gastos && registro.gastos.length > 0 ? (
            <ul className="lista">
              {registro.gastos.map((gasto) => (
                <li key={gasto.id_gasto}>
                  <span>{gasto.concepto}</span>
                  <span>{gasto.categoria || 'Sin categoría'}</span>
                  <span>{dinero(Number(gasto.monto))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Este registro no tiene gastos.</p>
          )}

          {sesion?.rol === 'AGENTE' ? (
            <form onSubmit={crearGasto} className="panel">
              <h2>Registrar gasto</h2>
              <label>
                Concepto
                <input
                  value={concepto}
                  onChange={(event) => setConcepto(event.target.value)}
                />
              </label>
              <label>
                Monto
                <input
                  inputMode="decimal"
                  value={monto}
                  onChange={(event) => setMonto(event.target.value)}
                />
              </label>
              <label>
                Categoría
                <input
                  value={categoria}
                  onChange={(event) => setCategoria(event.target.value)}
                />
              </label>
              <Aviso error={avisoFormulario} />
              <button type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Crear gasto'}
              </button>
            </form>
          ) : null}

          {sesion?.rol === 'SUPERVISOR' ? (
            <form onSubmit={guardarObservacion} className="panel">
              <h2>Actualizar observación</h2>
              <label>
                Observación
                <textarea
                  value={observacion}
                  onChange={(event) => setObservacion(event.target.value)}
                  rows={3}
                />
              </label>
              <Aviso error={avisoFormulario} />
              <button type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar observación'}
              </button>
            </form>
          ) : null}
        </>
      ) : null}
    </main>
  );
}
