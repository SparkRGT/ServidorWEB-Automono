import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Aviso } from '../Aviso.tsx';
import { login } from '../api.ts';
import { useAuth } from '../auth.tsx';

export default function LoginPage() {
  const { sesion, iniciar } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);

  if (sesion) return <Navigate to="/registros" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      iniciar(await login(email.trim(), password));
    } catch (caught) {
      setError(caught);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina estrecha">
      <h1>Gestión de ventas</h1>
      <p className="ayuda">Entra con tu cuenta de agente o supervisor.</p>
      <form onSubmit={onSubmit} className="panel">
        <label>
          Correo
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <Aviso error={error} />
        <button type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
