// Enrutador principal de la API: agrupa las rutas de cada módulo bajo /api.
//   /api/auth         -> público (registro e inicio de sesión)
//   /api/programas    -> requiere sesión
//   /api/estudiantes  -> requiere sesión
import { Router } from 'express';
import autenticacionRutas from './autenticacion.rutas.js';
import programasRutas from './programas.rutas.js';
import estudiantesRutas from './estudiantes.rutas.js';
import { requiereAutenticacion } from '../middlewares/autenticacion.js';
import { rutaNoEncontrada } from '../middlewares/errores.js';

const router = Router();

router.use('/auth', autenticacionRutas);
router.use('/programas', requiereAutenticacion, programasRutas);
router.use('/estudiantes', requiereAutenticacion, estudiantesRutas);

// Cualquier otra ruta bajo /api responde 404 en JSON.
router.use(rutaNoEncontrada);

export default router;
