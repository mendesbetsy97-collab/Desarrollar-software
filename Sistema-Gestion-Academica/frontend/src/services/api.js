// Cliente HTTP de la aplicación: todas las peticiones al backend pasan por aquí.
// Agrega el token de sesión, convierte la respuesta a JSON y lanza un ErrorApi si algo falla.

let tokenActual = null;
let alExpirarSesion = () => {};

export function establecerToken(token) {
  tokenActual = token;
}

// El contexto de sesión registra aquí qué hacer cuando el backend responde 401.
export function registrarExpiracion(funcion) {
  alExpirarSesion = funcion;
}

export class ErrorApi extends Error {
  constructor(estado, datos) {
    // Si hay detalles de validación se muestran todos; si no, el mensaje principal.
    super(datos.detalles?.join(' ') ?? datos.error ?? 'Ocurrió un error inesperado.');
    this.estado = estado;
    this.datos = datos;
  }
}

export async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const encabezados = { 'Content-Type': 'application/json' };
  if (tokenActual) encabezados.Authorization = `Bearer ${tokenActual}`;

  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi(0, { error: 'No se pudo conectar con el servidor. Verifique que el backend esté encendido.' });
  }

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    if (respuesta.status === 401 && tokenActual) alExpirarSesion();
    throw new ErrorApi(respuesta.status, datos);
  }
  return datos;
}
