import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.tsx';
import DetallePage from './pages/DetallePage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegistrosPage from './pages/RegistrosPage.tsx';
import type { ReactNode } from 'react';

function Privada({ children }: { children: ReactNode }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/registros"
        element={
          <Privada>
            <RegistrosPage />
          </Privada>
        }
      />
      <Route
        path="/registros/:id"
        element={
          <Privada>
            <DetallePage />
          </Privada>
        }
      />
      <Route path="*" element={<Navigate to="/registros" replace />} />
    </Routes>
  );
}
