// Controlador de estudiantes: consulta, registro, actualización y eliminación.
// Antes de llegar aquí, los middlewares ya revisaron la sesión, el id, que el estudiante exista
// y el formato de los datos. El controlador aplica la regla de negocio y arma la respuesta.
import { normalizarEstudiante, hoyISO } from '../utils/validaciones.js';
import { ErrorHttp } from '../utils/errores.js';

const MSG_DOCUMENTO_REPETIDO = 'Ya existe un estudiante registrado con este documento.';

export function listar(req, res) {
  const texto = typeof req.query.buscar === 'string' ? req.query.buscar : '';
  const lista = req.app.locals.repos.estudiantes.listar(texto);
  res.json({ total: lista.length, estudiantes: lista });
}

export function obtener(req, res) {
  res.json({ estudiante: req.estudiante });
}

export function crear(req, res) {
  const { estudiantes } = req.app.locals.repos;
  const nuevo = normalizarEstudiante(req.body);
  if (estudiantes.documentoOcupado(nuevo.documento)) throw new ErrorHttp(409, MSG_DOCUMENTO_REPETIDO);

  const id = estudiantes.crear({ ...nuevo, fechaRegistro: hoyISO() });
  res.status(201).json({ mensaje: 'Estudiante registrado correctamente.', estudiante: estudiantes.obtener(id) });
}

export function actualizar(req, res) {
  const { estudiantes } = req.app.locals.repos;
  const cambios = normalizarEstudiante(req.body);
  // El mismo estudiante puede conservar su documento; solo se rechaza si es de otro.
  if (estudiantes.documentoOcupado(cambios.documento, req.id)) throw new ErrorHttp(409, MSG_DOCUMENTO_REPETIDO);

  estudiantes.actualizar(req.id, cambios);
  res.json({ mensaje: 'Estudiante actualizado correctamente.', estudiante: estudiantes.obtener(req.id) });
}

export function eliminar(req, res) {
  req.app.locals.repos.estudiantes.eliminar(req.id);
  res.json({ mensaje: 'Estudiante eliminado correctamente.' });
}
