// Protege las vistas internas: si no hay sesión, envía al usuario a /login.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from '../context/SesionContext.jsx';

export default function RutaProtegida() {
  const { autenticado } = useSesion();
  const ubicacion = useLocation();

  if (!autenticado) {
    // Se recuerda a dónde quería ir para volver allí después de iniciar sesión.
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }
  return <Outlet />;
}
