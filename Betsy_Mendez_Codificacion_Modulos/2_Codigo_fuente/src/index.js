// Punto de entrada: inicia el servicio web en el puerto indicado.
// Los usuarios se guardan en la base de datos data/usuarios.db (se crea sola la primera vez).
import { fileURLToPath } from 'node:url';
import { crearServidor } from './servidor.js';

const PUERTO = process.env.PORT || 3000;
const RUTA_BASE_DATOS = fileURLToPath(new URL('../data/usuarios.db', import.meta.url));

const servidor = crearServidor({ rutaArchivo: RUTA_BASE_DATOS });

servidor.listen(PUERTO, () => {
  console.log(`Servicio de autenticación activo en http://localhost:${PUERTO}`);
  console.log(`Base de datos: ${RUTA_BASE_DATOS}`);
  console.log('Endpoints: POST /api/registro y POST /api/login');
});

// Al presionar Ctrl + C, cierra el servicio y la base de datos de forma ordenada.
process.on('SIGINT', () => servidor.close(() => process.exit(0)));
