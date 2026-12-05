// Rutas de autenticación: /api/auth/...
import { Router } from 'express';
import * as controlador from '../controladores/autenticacion.controlador.js';
import { validarCuerpo } from '../middlewares/validaciones.js';
import { requiereAutenticacion } from '../middlewares/autenticacion.js';
import { metodoNoPermitido } from '../middlewares/errores.js';
import { validarRegistro, validarLogin } from '../utils/validaciones.js';

const router = Router();

router.route('/registro')
  .post(validarCuerpo(validarRegistro), controlador.registrar)
  .all(metodoNoPermitido('POST'));

router.route('/login')
  .post(validarCuerpo(validarLogin), controlador.iniciarSesion)
  .all(metodoNoPermitido('POST'));

router.route('/perfil')
  .get(requiereAutenticacion, controlador.perfil)
  .all(metodoNoPermitido('GET'));

export default router;
