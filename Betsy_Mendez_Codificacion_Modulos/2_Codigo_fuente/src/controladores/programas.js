// Controlador de programas académicos: consulta, actualización y eliminación por id.
// La creación de programas no se ofrece en esta versión (GET /api/programas responde 405 a POST).
import { validarPrograma, normalizarTexto } from '../validaciones.js';
import { leerCuerpo, responder } from '../http.js';

// Lista los nombres de los programas (formato que ya usa el formulario).
export function listar(res, programas) {
  return responder(res, 200, { programas: programas.nombres() });
}

export function obtener(res, programas, id) {
  const programa = programas.obtener(id);
  if (!programa) return responder(res, 404, { error: 'Programa no encontrado.' });
  return responder(res, 200, { programa });
}

export async function actualizar(req, res, programas, id) {
  if (!programas.obtener(id)) return responder(res, 404, { error: 'Programa no encontrado.' });

  const datos = await leerCuerpo(req);
  const errores = validarPrograma(datos);
  if (errores.length > 0) return responder(res, 400, { error: 'Datos no válidos.', detalles: errores });

  const nombre = normalizarTexto(datos.nombre);
  if (programas.nombreOcupado(nombre, id)) {
    return responder(res, 409, { error: 'Ya existe un programa con ese nombre.' });
  }
  programas.actualizar(id, nombre);
  return responder(res, 200, { mensaje: 'Programa actualizado correctamente.', programa: programas.obtener(id) });
}

export function eliminar(res, programas, id) {
  const programa = programas.obtener(id);
  if (!programa) return responder(res, 404, { error: 'Programa no encontrado.' });
  // No se borra un programa que tiene estudiantes: se perderían sus datos académicos.
  if (programas.cantidadEstudiantes(programa.nombre) > 0) {
    return responder(res, 409, { error: 'No se puede eliminar el programa porque tiene estudiantes asignados.' });
  }
  programas.eliminar(id);
  return responder(res, 200, { mensaje: 'Programa eliminado correctamente.' });
}
