// Rutas de estudiantes: /api/estudiantes/...
// Cada ruta encadena middlewares (id, existencia, validación) y al final el controlador.
// La protección con sesión se aplica a todo este grupo en rutas/index.js.
import { Router } from 'express';
import * as controlador from '../controladores/estudiantes.controlador.js';
import { validarId, validarCuerpo } from '../middlewares/validaciones.js';
import { cargarEstudiante } from '../middlewares/recursos.js';
import { metodoNoPermitido } from '../middlewares/errores.js';
import { validarEstudiante, hoyISO } from '../utils/validaciones.js';

const router = Router();

// La lista de programas válidos se consulta en la base de datos en cada petición.
const validarDatosEstudiante = validarCuerpo((cuerpo, req) =>
  validarEstudiante(cuerpo, hoyISO(), req.app.locals.repos.programas.nombres())
);

router.route('/')
  .get(controlador.listar)
  .post(validarDatosEstudiante, controlador.crear)
  .all(metodoNoPermitido('GET', 'POST'));

router.route('/:id')
  .all(validarId, cargarEstudiante)
  .get(controlador.obtener)
  .put(validarDatosEstudiante, controlador.actualizar)
  .delete(controlador.eliminar)
  .all(metodoNoPermitido('GET', 'PUT', 'DELETE'));

export default router;
