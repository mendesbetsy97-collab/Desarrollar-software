// Funciones de seguridad: contraseñas (scrypt) y tokens de sesión (JWT).
// La contraseña NUNCA se guarda en texto plano: solo se guarda su hash y una sal aleatoria.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { entorno } from '../config/entorno.js';

const LONGITUD_HASH = 64;

// Genera una sal aleatoria y el hash de la contraseña.
export function generarHash(contrasena) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(contrasena, salt, LONGITUD_HASH).toString('hex');
  return { salt, hash };
}

// Compara la contraseña ingresada con el hash guardado, en tiempo constante.
export function verificarContrasena(contrasena, salt, hashGuardado) {
  const hashNuevo = scryptSync(contrasena, salt, LONGITUD_HASH);
  const hashOriginal = Buffer.from(hashGuardado, 'hex');
  if (hashOriginal.length !== hashNuevo.length) return false;
  return timingSafeEqual(hashNuevo, hashOriginal);
}

// Crea el token de sesión que el frontend envía en el encabezado Authorization.
export function generarToken(usuario) {
  return jwt.sign({ usuario }, entorno.jwtSecreto, { expiresIn: entorno.jwtExpira });
}

// Devuelve los datos del token si es válido; lanza un error si no lo es o si expiró.
export function verificarToken(token) {
  return jwt.verify(token, entorno.jwtSecreto);
}
