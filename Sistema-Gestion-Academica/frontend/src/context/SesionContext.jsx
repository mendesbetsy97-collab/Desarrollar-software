// Contexto de sesión: guarda el usuario y el token, y los comparte con todos los componentes.
// El token se conserva en localStorage para no perder la sesión al recargar la página.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { establecerToken, registrarExpiracion } from '../services/api.js';
import * as autenticacion from '../services/autenticacionServicio.js';

const CLAVE = 'sga-sesion';
const SesionContext = createContext(null);

function leerSesionGuardada() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(() => {
    const guardada = leerSesionGuardada();
    establecerToken(guardada?.token ?? null);
    return guardada;
  });
  const [avisoExpiracion, setAvisoExpiracion] = useState('');

  const guardar = useCallback((nueva) => {
    establecerToken(nueva?.token ?? null);
    if (nueva) localStorage.setItem(CLAVE, JSON.stringify(nueva));
    else localStorage.removeItem(CLAVE);
    setSesion(nueva);
  }, []);

  const entrar = useCallback(async (usuario, contrasena) => {
    const datos = await autenticacion.iniciarSesion(usuario, contrasena);
    setAvisoExpiracion('');
    guardar({ usuario: datos.usuario, token: datos.token });
    return datos;
  }, [guardar]);

  const salir = useCallback(() => guardar(null), [guardar]);

  // Si el backend rechaza el token (expiró), se cierra la sesión y se avisa en el login.
  useEffect(() => {
    registrarExpiracion(() => {
      setAvisoExpiracion('Tu sesión expiró. Inicia sesión nuevamente.');
      guardar(null);
    });
  }, [guardar]);

  const valor = useMemo(
    () => ({ usuario: sesion?.usuario ?? null, autenticado: Boolean(sesion?.token), entrar, salir, avisoExpiracion }),
    [sesion, entrar, salir, avisoExpiracion]
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

// Hook para usar la sesión desde cualquier componente.
// eslint-disable-next-line react-refresh/only-export-components
export function useSesion() {
  const contexto = useContext(SesionContext);
  if (!contexto) throw new Error('useSesion debe usarse dentro de <ProveedorSesion>.');
  return contexto;
}
