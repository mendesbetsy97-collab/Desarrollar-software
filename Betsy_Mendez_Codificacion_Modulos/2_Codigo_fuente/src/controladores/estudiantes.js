// Controlador de estudiantes: consulta, registro, actualización y eliminación.
import { validarEstudiante, normalizarEstudiante, hoyISO } from '../validaciones.js';
import { leerCuerpo, responder } from '../http.js';

const MSG_DOCUMENTO_REPETIDO = 'Ya existe un estudiante registrado con este documento.';

export function listar(res, estudiantes, texto) {
  const lista = estudiantes.listar(texto);
  return responder(res, 200, { total: lista.length, estudiantes: lista });
}

export function obtener(res, estudiantes, id) {
  const estudiante = estudiantes.obtener(id);
  if (!estudiante) return responder(res, 404, { error: 'Estudiante no encontrado.' });
  return responder(res, 200, { estudiante });
}

export async function crear(req, res, estudiantes, programas) {
  const datos = await leerCuerpo(req);
  const errores = validarEstudiante(datos, hoyISO(), programas.nombres());
  if (errores.length > 0) return responder(res, 400, { error: 'Datos no válidos.', detalles: errores });

  const nuevo = normalizarEstudiante(datos);
  if (estudiantes.documentoOcupado(nuevo.documento)) return responder(res, 409, { error: MSG_DOCUMENTO_REPETIDO });

  const id = estudiantes.crear({ ...nuevo, fechaRegistro: hoyISO() });
  return responder(res, 201, { mensaje: 'Estudiante registrado correctamente.', estudiante: estudiantes.obtener(id) });
}

export async function actualizar(req, res, estudiantes, programas, id) {
  if (!estudiantes.obtener(id)) return responder(res, 404, { error: 'Estudiante no encontrado.' });

  const datos = await leerCuerpo(req);
  const errores = validarEstudiante(datos, hoyISO(), programas.nombres());
  if (errores.length > 0) return responder(res, 400, { error: 'Datos no válidos.', detalles: errores });

  const cambios = normalizarEstudiante(datos);
  // El mismo estudiante puede conservar su documento; solo se rechaza si es de otro.
  if (estudiantes.documentoOcupado(cambios.documento, id)) return responder(res, 409, { error: MSG_DOCUMENTO_REPETIDO });

  estudiantes.actualizar(id, cambios);
  return responder(res, 200, { mensaje: 'Estudiante actualizado correctamente.', estudiante: estudiantes.obtener(id) });
}

export function eliminar(res, estudiantes, id) {
  if (!estudiantes.obtener(id)) return responder(res, 404, { error: 'Estudiante no encontrado.' });
  estudiantes.eliminar(id);
  return responder(res, 200, { mensaje: 'Estudiante eliminado correctamente.' });
}
