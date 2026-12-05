// Middlewares de cierre: método no permitido, ruta inexistente y manejo central de errores.
import { ErrorHttp } from '../utils/errores.js';
import { DocumentoDuplicadoError } from '../repositorios/estudiantes.js';

// Se coloca al final de una ruta: si ningún método coincidió, responde 405.
export function metodoNoPermitido(...permitidos) {
  return (req, res, next) => {
    res.set('Allow', permitidos.join(', '));
    next(new ErrorHttp(405, `Método no permitido. Use ${permitidos.join(', ')}.`));
  };
}

// Ninguna ruta de la API coincidió.
export function rutaNoEncontrada(req, res, next) {
  next(new ErrorHttp(404, 'Ruta no encontrada.'));
}

// Manejador central: convierte cualquier error en una respuesta JSON con su código HTTP.
// Express lo reconoce como manejador de errores porque recibe 4 parámetros.
// eslint-disable-next-line no-unused-vars
export function manejarErrores(error, req, res, next) {
  if (error instanceof ErrorHttp) {
    const cuerpo = { error: error.message };
    if (error.detalles) cuerpo.detalles = error.detalles;
    return res.status(error.estado).json(cuerpo);
  }
  if (error instanceof DocumentoDuplicadoError) {
    return res.status(409).json({ error: 'Ya existe un estudiante registrado con este documento.' });
  }
  // Errores producidos por express.json() al leer el cuerpo.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición debe ser JSON válido.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor.' });
}
