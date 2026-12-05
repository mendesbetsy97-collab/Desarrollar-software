// Controlador de programas académicos: consulta, creación, actualización y eliminación.
import { normalizarTexto } from '../utils/validaciones.js';
import { ErrorHttp } from '../utils/errores.js';

const MSG_NOMBRE_REPETIDO = 'Ya existe un programa con ese nombre.';

// Lista los programas con su id y nombre.
export function listar(req, res) {
  const programas = req.app.locals.repos.programas.listar();
  res.json({ total: programas.length, programas });
}

export function obtener(req, res) {
  res.json({ programa: req.programa });
}

export function crear(req, res) {
  const { programas } = req.app.locals.repos;
  const nombre = normalizarTexto(req.body.nombre);
  if (programas.nombreOcupado(nombre)) throw new ErrorHttp(409, MSG_NOMBRE_REPETIDO);

  const id = programas.crear(nombre);
  res.status(201).json({ mensaje: 'Programa creado correctamente.', programa: programas.obtener(id) });
}

export function actualizar(req, res) {
  const { programas } = req.app.locals.repos;
  const nombre = normalizarTexto(req.body.nombre);
  if (programas.nombreOcupado(nombre, req.id)) throw new ErrorHttp(409, MSG_NOMBRE_REPETIDO);

  programas.actualizar(req.id, nombre);
  res.json({ mensaje: 'Programa actualizado correctamente.', programa: programas.obtener(req.id) });
}

export function eliminar(req, res) {
  const { programas } = req.app.locals.repos;
  // No se borra un programa que tiene estudiantes: se perderían sus datos académicos.
  if (programas.cantidadEstudiantes(req.programa.nombre) > 0) {
    throw new ErrorHttp(409, 'No se puede eliminar el programa porque tiene estudiantes asignados.');
  }
  programas.eliminar(req.id);
  res.json({ mensaje: 'Programa eliminado correctamente.' });
}
