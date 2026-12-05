// Peticiones del servicio de programas académicos (/api/programas).
import { pedir } from './api.js';

export const listarProgramas = () => pedir('/programas');

export const crearPrograma = (nombre) => pedir('/programas', { metodo: 'POST', cuerpo: { nombre } });

export const actualizarPrograma = (id, nombre) => pedir(`/programas/${id}`, { metodo: 'PUT', cuerpo: { nombre } });

export const eliminarPrograma = (id) => pedir(`/programas/${id}`, { metodo: 'DELETE' });
