// Controlador de autenticación: registro e inicio de sesión.
import { generarHash, verificarContrasena } from '../seguridad.js';
import { validarRegistro, validarLogin } from '../validaciones.js';
import { leerCuerpo, responder } from '../http.js';

export async function registrar(req, res, usuarios) {
  const datos = await leerCuerpo(req);
  const errores = validarRegistro(datos);
  if (errores.length > 0) {
    return responder(res, 400, { error: 'Datos no válidos.', detalles: errores });
  }

  // Los nombres de usuario no distinguen mayúsculas.
  const usuario = datos.usuario.trim().toLowerCase();
  if (usuarios.buscar(usuario)) {
    return responder(res, 409, { error: 'El usuario ya existe.' });
  }

  // Se guarda el hash y la sal, nunca la contraseña.
  const { salt, hash } = generarHash(datos.contrasena);
  const creado = usuarios.crear({ usuario, salt, hash, fechaRegistro: new Date().toISOString() });
  if (!creado) {
    return responder(res, 409, { error: 'El usuario ya existe.' });
  }
  return responder(res, 201, { mensaje: 'Registro exitoso.' });
}

export async function iniciarSesion(req, res, usuarios) {
  const datos = await leerCuerpo(req);
  const errores = validarLogin(datos);
  if (errores.length > 0) {
    return responder(res, 400, { error: 'Datos no válidos.', detalles: errores });
  }

  const registro = usuarios.buscar(datos.usuario.trim().toLowerCase());
  // Se responde igual si el usuario no existe o la contraseña no coincide,
  // para no revelar qué usuarios están registrados.
  const esValida =
    registro !== null && verificarContrasena(datos.contrasena, registro.salt, registro.hash);
  if (!esValida) {
    return responder(res, 401, { error: 'Error en la autenticación: usuario o contraseña incorrectos.' });
  }
  return responder(res, 200, { mensaje: 'Autenticación satisfactoria.' });
}
