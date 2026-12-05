// Middleware de autenticación: protege las rutas que solo puede usar el coordinador con sesión iniciada.
// El frontend envía el token recibido en el login en el encabezado:  Authorization: Bearer <token>
import { verificarToken } from '../utils/seguridad.js';
import { ErrorHttp } from '../utils/errores.js';

export function requiereAutenticacion(req, res, next) {
  const encabezado = req.get('Authorization') ?? '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new ErrorHttp(401, 'Debe iniciar sesión para acceder a este recurso.'));
  }

  try {
    const datos = verificarToken(token);
    req.usuario = datos.usuario; // queda disponible para los controladores
    next();
  } catch {
    next(new ErrorHttp(401, 'La sesión no es válida o ha expirado. Inicie sesión nuevamente.'));
  }
}
