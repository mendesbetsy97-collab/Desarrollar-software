// Middlewares de validación: revisan la petición antes de que llegue al controlador.
// Si algo no es válido, responden con error y el controlador no se ejecuta.
import { ErrorHttp } from '../utils/errores.js';

// Revisa que el parámetro :id de la URL sea un número entero positivo y lo deja en req.id.
export function validarId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    return next(new ErrorHttp(400, 'El identificador debe ser un número entero.'));
  }
  req.id = Number(req.params.id);
  next();
}

// Ejecuta una función de validación sobre el cuerpo (req.body).
// La función recibe (cuerpo, req) y devuelve la lista de errores.
export function validarCuerpo(validador) {
  return (req, res, next) => {
    const errores = validador(req.body, req);
    if (errores.length > 0) {
      return next(new ErrorHttp(400, 'Datos no válidos.', errores));
    }
    next();
  };
}
