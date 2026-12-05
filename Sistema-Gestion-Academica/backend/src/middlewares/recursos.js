// Middlewares que buscan el recurso indicado por :id y responden 404 si no existe.
// Si existe, lo dejan en la petición (req.estudiante o req.programa) para el controlador.
import { ErrorHttp } from '../utils/errores.js';

export function cargarEstudiante(req, res, next) {
  const estudiante = req.app.locals.repos.estudiantes.obtener(req.id);
  if (!estudiante) return next(new ErrorHttp(404, 'Estudiante no encontrado.'));
  req.estudiante = estudiante;
  next();
}

export function cargarPrograma(req, res, next) {
  const programa = req.app.locals.repos.programas.obtener(req.id);
  if (!programa) return next(new ErrorHttp(404, 'Programa no encontrado.'));
  req.programa = programa;
  next();
}
