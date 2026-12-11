import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Sesion } from './types.ts';

const CLAVE = 'gestion-ventas-sesion';

interface AuthContextValue {
  sesion: Sesion | null;
  iniciar: (sesion: Sesion) => void;
  cerrar: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function leerSesion(): Sesion | null {
  const raw = sessionStorage.getItem(CLAVE);
  if (!raw) return null;
  try {
    const sesion = JSON.parse(raw) as Sesion;
    if (!sesion.access_token || !sesion.rol) return null;
    return sesion;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion);

  const value = useMemo<AuthContextValue>(
    () => ({
      sesion,
      iniciar(siguiente) {
        sessionStorage.setItem(CLAVE, JSON.stringify(siguiente));
        setSesion(siguiente);
      },
      cerrar() {
        sessionStorage.removeItem(CLAVE);
        setSesion(null);
      },
    }),
    [sesion],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return value;
}
