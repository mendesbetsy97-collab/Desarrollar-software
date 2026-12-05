// Peticiones del servicio de autenticación (/api/auth).
import { pedir } from './api.js';

export const registrarUsuario = (usuario, contrasena) =>
  pedir('/auth/registro', { metodo: 'POST', cuerpo: { usuario, contrasena } });

export const iniciarSesion = (usuario, contrasena) =>
  pedir('/auth/login', { metodo: 'POST', cuerpo: { usuario, contrasena } });

export const obtenerPerfil = () => pedir('/auth/perfil');
