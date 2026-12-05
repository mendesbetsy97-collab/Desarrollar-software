// Controlador de autenticación: registro e inicio de sesión.
// Los datos ya llegan validados por el middleware validarCuerpo (ver rutas/autenticacion.rutas.js).
import { generarHash, verificarContrasena, generarToken } from '../utils/seguridad.js';
import { ErrorHttp } from '../utils/errores.js';

export function registrar(req, res) {
  const { usuarios } = req.app.locals.repos;
  // Los nombres de usuario no distinguen mayúsculas.
  const usuario = req.body.usuario.trim().toLowerCase();
  if (usuarios.buscar(usuario)) throw new ErrorHttp(409, 'El usuario ya existe.');

  // Se guarda el hash y la sal, nunca la contraseña.
  const { salt, hash } = generarHash(req.body.contrasena);
  const creado = usuarios.crear({ usuario, salt, hash, fechaRegistro: new Date().toISOString() });
  if (!creado) throw new ErrorHttp(409, 'El usuario ya existe.');

  res.status(201).json({ mensaje: 'Registro exitoso.' });
}

export function iniciarSesion(req, res) {
  const { usuarios } = req.app.locals.repos;
  const usuario = req.body.usuario.trim().toLowerCase();
  const registro = usuarios.buscar(usuario);

  // Se responde igual si el usuario no existe o la contraseña no coincide,
  // para no revelar qué usuarios están registrados.
  const esValida = registro !== null && verificarContrasena(req.body.contrasena, registro.salt, registro.hash);
  if (!esValida) {
    throw new ErrorHttp(401, 'Error en la autenticación: usuario o contraseña incorrectos.');
  }

  res.json({ mensaje: 'Autenticación satisfactoria.', usuario, token: generarToken(usuario) });
}

// Devuelve el usuario dueño del token (sirve al frontend para comprobar la sesión).
export function perfil(req, res) {
  res.json({ usuario: req.usuario });
}
