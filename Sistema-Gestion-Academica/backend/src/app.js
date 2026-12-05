// Configuración de la aplicación Express. Flujo de una petición:
//   middlewares globales -> rutas -> middlewares de la ruta -> controlador -> repositorio -> SQLite
//   y si algo falla -> manejarErrores
import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { abrirBaseDatos } from './config/baseDatos.js';
import { entorno } from './config/entorno.js';
import { crearRepositorioUsuarios } from './repositorios/usuarios.js';
import { crearRepositorioEstudiantes } from './repositorios/estudiantes.js';
import { crearRepositorioProgramas } from './repositorios/programas.js';
import rutasApi from './rutas/index.js';
import { registrarPeticiones } from './middlewares/registrarPeticiones.js';
import { manejarErrores } from './middlewares/errores.js';

// Carpeta donde Vite deja el frontend compilado (npm run build).
const CARPETA_FRONTEND = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

// Sin rutaBaseDatos, la base de datos existe solo en memoria (se usa en las pruebas).
export function crearApp({ rutaBaseDatos = null } = {}) {
  const db = abrirBaseDatos(rutaBaseDatos);
  const app = express();

  // Los repositorios quedan disponibles para los controladores en req.app.locals.repos.
  app.locals.db = db;
  app.locals.repos = {
    usuarios: crearRepositorioUsuarios(db),
    estudiantes: crearRepositorioEstudiantes(db),
    programas: crearRepositorioProgramas(db),
  };

  // ---------- Middlewares globales ----------
  app.disable('x-powered-by');
  if (!entorno.esPrueba) app.use(registrarPeticiones);
  app.use(cors({ origin: entorno.origenFrontend })); // permite las peticiones del frontend en desarrollo
  app.use(express.json({ limit: '100kb' }));          // convierte el cuerpo JSON en req.body

  // ---------- Rutas de la API ----------
  app.use('/api', rutasApi);

  // ---------- Frontend React compilado ----------
  // En producción, el mismo servidor entrega la aplicación React (frontend/dist).
  if (existsSync(CARPETA_FRONTEND)) {
    app.use(express.static(CARPETA_FRONTEND));
    // Las rutas de React (/estudiantes, /programas, ...) devuelven index.html.
    app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile('index.html', { root: CARPETA_FRONTEND }));
  } else {
    app.get('/', (req, res) => res.json({
      mensaje: 'API del Sistema de Gestión Académica activa. Ejecute "npm run build" para servir el frontend.',
    }));
  }

  // ---------- Manejo central de errores (siempre al final) ----------
  app.use(manejarErrores);

  return app;
}
