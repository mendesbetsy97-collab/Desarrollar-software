// Funciones de apoyo para las pruebas: inician la API en un puerto libre y envían peticiones.
import { once } from 'node:events';

// Se marca el entorno de pruebas antes de cargar la aplicación (oculta el registro de peticiones).
process.env.NODE_ENV = 'test';
const { crearApp } = await import('../src/app.js');

export const ADSO = 'Análisis y Desarrollo de Software (ADSO)';
export const SISTEMAS = 'Sistemas Informáticos';

// Inicia la API. Sin rutaBaseDatos, la base de datos queda en memoria.
export async function iniciarServidor({ rutaBaseDatos = null } = {}) {
  const app = crearApp({ rutaBaseDatos });
  const servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const base = `http://127.0.0.1:${servidor.address().port}`;

  // Envía una petición y devuelve el código HTTP, el cuerpo JSON y los encabezados.
  async function peticion(ruta, { metodo = 'GET', cuerpo, token, encabezados = {} } = {}) {
    const opciones = { method: metodo, headers: { 'Content-Type': 'application/json', ...encabezados } };
    if (token) opciones.headers.Authorization = `Bearer ${token}`;
    if (cuerpo !== undefined) opciones.body = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
    const res = await fetch(base + ruta, opciones);
    const texto = await res.text();
    let datos;
    try { datos = JSON.parse(texto); } catch { datos = texto; }
    return { status: res.status, datos, headers: res.headers };
  }

  // Registra un usuario e inicia sesión; devuelve el token.
  async function obtenerToken(usuario = 'coordinador', contrasena = 'clave2026') {
    await peticion('/api/auth/registro', { metodo: 'POST', cuerpo: { usuario, contrasena } });
    const r = await peticion('/api/auth/login', { metodo: 'POST', cuerpo: { usuario, contrasena } });
    return r.datos.token;
  }

  async function detener() {
    servidor.closeAllConnections();
    await new Promise((resolver) => servidor.close(resolver));
    app.locals.db.close();
  }

  return { base, peticion, obtenerToken, detener };
}
