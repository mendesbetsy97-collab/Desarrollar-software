// Peticiones del servicio de estudiantes (/api/estudiantes).
import { pedir } from './api.js';

export const listarEstudiantes = (buscar = '') =>
  pedir(`/estudiantes?buscar=${encodeURIComponent(buscar)}`);

export const obtenerEstudiante = (id) => pedir(`/estudiantes/${id}`);

export const crearEstudiante = (datos) => pedir('/estudiantes', { metodo: 'POST', cuerpo: datos });

export const actualizarEstudiante = (id, datos) => pedir(`/estudiantes/${id}`, { metodo: 'PUT', cuerpo: datos });

export const eliminarEstudiante = (id) => pedir(`/estudiantes/${id}`, { metodo: 'DELETE' });
