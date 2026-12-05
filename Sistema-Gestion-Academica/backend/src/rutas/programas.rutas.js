// Rutas de programas académicos: /api/programas/...
import { Router } from 'express';
import * as controlador from '../controladores/programas.controlador.js';
import { validarId, validarCuerpo } from '../middlewares/validaciones.js';
import { cargarPrograma } from '../middlewares/recursos.js';
import { metodoNoPermitido } from '../middlewares/errores.js';
import { validarPrograma } from '../utils/validaciones.js';

const router = Router();

router.route('/')
  .get(controlador.listar)
  .post(validarCuerpo(validarPrograma), controlador.crear)
  .all(metodoNoPermitido('GET', 'POST'));

router.route('/:id')
  .all(validarId, cargarPrograma)
  .get(controlador.obtener)
  .put(validarCuerpo(validarPrograma), controlador.actualizar)
  .delete(controlador.eliminar)
  .all(metodoNoPermitido('GET', 'PUT', 'DELETE'));

export default router;
