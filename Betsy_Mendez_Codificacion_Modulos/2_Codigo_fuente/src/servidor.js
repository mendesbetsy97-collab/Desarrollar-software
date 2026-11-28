// Composición del servicio. Flujo de una petición:
//   rutas.js -> controladores -> validaciones y repositorios -> SQLite
import http from 'node:http';
import { abrirBaseDatos } from './baseDatos.js';
import { crearRepositorioUsuarios } from './usuarios.js';
import { crearRepositorioEstudiantes } from './estudiantes.js';
import { crearProgramasRepositorio } from './programas.js';
import { crearManejador } from './rutas.js';

// Sin rutaArchivo, la base de datos existe solo en memoria (se usa en las pruebas).
export function crearServidor({ rutaArchivo = null } = {}) {
  const db = abrirBaseDatos(rutaArchivo);
  const repos = {
    usuarios: crearRepositorioUsuarios(db),
    estudiantes: crearRepositorioEstudiantes(db),
    programas: crearProgramasRepositorio(db),
  };

  const servidor = http.createServer(crearManejador(repos));
  // Al cerrar el servidor también se cierra la base de datos.
  servidor.on('close', () => db.close());
  return servidor;
}
