// Funciones de seguridad para las contraseñas.
// Usa scrypt, un algoritmo que protege contra ataques de fuerza bruta.
// La contraseña NUNCA se guarda en texto plano: solo se guarda su hash y una sal aleatoria.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const LONGITUD_HASH = 64;

// Genera una sal aleatoria y el hash de la contraseña.
export function generarHash(contrasena) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(contrasena, salt, LONGITUD_HASH).toString('hex');
  return { salt, hash };
}

// Compara la contraseña ingresada con el hash guardado.
// timingSafeEqual compara en tiempo constante para evitar pistas por el tiempo de respuesta.
export function verificarContrasena(contrasena, salt, hashGuardado) {
  const hashNuevo = scryptSync(contrasena, salt, LONGITUD_HASH);
  const hashOriginal = Buffer.from(hashGuardado, 'hex');
  if (hashOriginal.length !== hashNuevo.length) return false;
  return timingSafeEqual(hashNuevo, hashOriginal);
}
