// Configuración del servicio leída de las variables de entorno (archivo .env).
// Si una variable no existe se usa un valor por defecto apto para desarrollo.
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const secretoDefinido = process.env.JWT_SECRETO;
if (!secretoDefinido && process.env.NODE_ENV !== 'test') {
  console.warn('Aviso: JWT_SECRETO no está definido en .env; se usa una clave temporal (las sesiones se pierden al reiniciar).');
}

export const entorno = {
  puerto: Number(process.env.PUERTO ?? process.env.PORT ?? 3000),
  rutaBaseDatos: process.env.RUTA_BASE_DATOS ?? fileURLToPath(new URL('../../data/academico.db', import.meta.url)),
  jwtSecreto: secretoDefinido ?? randomBytes(32).toString('hex'),
  jwtExpira: process.env.JWT_EXPIRA ?? '8h',
  origenFrontend: process.env.ORIGEN_FRONTEND ?? 'http://localhost:5173',
  esPrueba: process.env.NODE_ENV === 'test',
};
