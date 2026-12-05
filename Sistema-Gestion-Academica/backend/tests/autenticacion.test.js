// Pruebas del servicio de autenticación y del middleware que protege las rutas.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { iniciarServidor } from './ayudas.js';

let api;
before(async () => { api = await iniciarServidor(); });
after(() => api.detener());

const post = (ruta, cuerpo) => api.peticion(ruta, { metodo: 'POST', cuerpo });

// ---------- REGISTRO ----------

test('REG-01: registra un usuario válido y responde 201', async () => {
  const r = await post('/api/auth/registro', { usuario: 'betsy_mendez', contrasena: 'clave2026' });
  assert.equal(r.status, 201);
  assert.equal(r.datos.mensaje, 'Registro exitoso.');
});

test('REG-02: no permite registrar el mismo usuario dos veces (sin importar mayúsculas)', async () => {
  const r = await post('/api/auth/registro', { usuario: 'BETSY_MENDEZ', contrasena: 'otraClave1' });
  assert.equal(r.status, 409);
  assert.equal(r.datos.error, 'El usuario ya existe.');
});

test('REG-03: rechaza un usuario con caracteres no permitidos', async () => {
  const r = await post('/api/auth/registro', { usuario: 'juan perez!', contrasena: 'clave2026' });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.some((d) => d.includes('El usuario debe tener')));
});

test('REG-04: rechaza una contraseña menor a 8 caracteres', async () => {
  const r = await post('/api/auth/registro', { usuario: 'carlos01', contrasena: 'abc1' });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La contraseña debe tener al menos 8 caracteres.'));
});

test('REG-05: rechaza una contraseña sin números', async () => {
  const r = await post('/api/auth/registro', { usuario: 'carlos02', contrasena: 'soloLetras' });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La contraseña debe contener al menos una letra y un número.'));
});

test('REG-06: rechaza un registro sin usuario ni contraseña', async () => {
  const r = await post('/api/auth/registro', {});
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('El usuario es obligatorio.'));
  assert.ok(r.datos.detalles.includes('La contraseña es obligatoria.'));
});

// ---------- LOGIN ----------

test('LOG-01: inicio de sesión correcto responde 200 con mensaje y token', async () => {
  const r = await post('/api/auth/login', { usuario: 'betsy_mendez', contrasena: 'clave2026' });
  assert.equal(r.status, 200);
  assert.equal(r.datos.mensaje, 'Autenticación satisfactoria.');
  assert.equal(r.datos.usuario, 'betsy_mendez');
  assert.equal(typeof r.datos.token, 'string');
});

test('LOG-02: el usuario no distingue mayúsculas al iniciar sesión', async () => {
  const r = await post('/api/auth/login', { usuario: 'Betsy_Mendez', contrasena: 'clave2026' });
  assert.equal(r.status, 200);
});

test('LOG-03: contraseña incorrecta responde 401', async () => {
  const r = await post('/api/auth/login', { usuario: 'betsy_mendez', contrasena: 'claveMala9' });
  assert.equal(r.status, 401);
  assert.match(r.datos.error, /Error en la autenticación/);
  assert.equal(r.datos.token, undefined);
});

test('LOG-04: usuario inexistente responde 401 con el mismo error', async () => {
  const r = await post('/api/auth/login', { usuario: 'noexiste01', contrasena: 'clave2026' });
  assert.equal(r.status, 401);
  assert.match(r.datos.error, /Error en la autenticación/);
});

test('LOG-05: login sin usuario o contraseña responde 400', async () => {
  const r = await post('/api/auth/login', { usuario: '' });
  assert.equal(r.status, 400);
  assert.equal(r.datos.detalles.length, 2);
});

// ---------- MIDDLEWARE DE AUTENTICACIÓN ----------

test('AUT-01: sin token, las rutas protegidas responden 401', async () => {
  for (const ruta of ['/api/estudiantes', '/api/programas', '/api/estudiantes/1', '/api/auth/perfil']) {
    const r = await api.peticion(ruta);
    assert.equal(r.status, 401, ruta);
    assert.equal(r.datos.error, 'Debe iniciar sesión para acceder a este recurso.');
  }
});

test('AUT-02: un token alterado o inventado responde 401', async () => {
  const r = await api.peticion('/api/estudiantes', { token: 'token.falso.123' });
  assert.equal(r.status, 401);
  assert.match(r.datos.error, /sesión no es válida/);
});

test('AUT-03: con el token del login se accede a las rutas protegidas', async () => {
  const login = await post('/api/auth/login', { usuario: 'betsy_mendez', contrasena: 'clave2026' });
  const perfil = await api.peticion('/api/auth/perfil', { token: login.datos.token });
  assert.equal(perfil.status, 200);
  assert.equal(perfil.datos.usuario, 'betsy_mendez');
  const lista = await api.peticion('/api/estudiantes', { token: login.datos.token });
  assert.equal(lista.status, 200);
});

// ---------- ERRORES GENERALES ----------

test('ERR-01: un cuerpo que no es JSON válido responde 400', async () => {
  const r = await post('/api/auth/login', '{usuario: sin comillas');
  assert.equal(r.status, 400);
  assert.equal(r.datos.error, 'El cuerpo de la petición debe ser JSON válido.');
});

test('ERR-02: un JSON que no es objeto (una lista) responde 400', async () => {
  const r = await post('/api/auth/registro', [1, 2, 3]);
  assert.equal(r.status, 400);
});

test('ERR-03: usar GET en /api/auth/login responde 405', async () => {
  const r = await api.peticion('/api/auth/login');
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('allow'), 'POST');
});

test('ERR-04: una ruta de la API que no existe responde 404 en JSON', async () => {
  const r = await post('/api/otra-ruta', {});
  assert.equal(r.status, 404);
  assert.match(r.headers.get('content-type'), /application\/json/);
  assert.equal(r.datos.error, 'Ruta no encontrada.');
});

test('ERR-05: un cuerpo de más de 100 KB responde 413', async () => {
  const r = await post('/api/auth/login', { usuario: 'a'.repeat(110 * 1024), contrasena: 'x' });
  assert.equal(r.status, 413);
});

test('ERR-06: CORS permite el origen del frontend de desarrollo', async () => {
  const r = await api.peticion('/api/auth/login', { metodo: 'POST', cuerpo: {}, encabezados: { Origin: 'http://localhost:5173' } });
  assert.equal(r.headers.get('access-control-allow-origin'), 'http://localhost:5173');
});

// ---------- PERSISTENCIA ----------

test('PER-01: un usuario registrado sigue existiendo después de reiniciar el servicio', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'sga-'));
  const rutaBaseDatos = join(carpeta, 'academico.db');
  try {
    const primera = await iniciarServidor({ rutaBaseDatos });
    const alta = await primera.peticion('/api/auth/registro', { metodo: 'POST', cuerpo: { usuario: 'persiste_01', contrasena: 'clave2026' } });
    assert.equal(alta.status, 201);
    await primera.detener();
    assert.ok(existsSync(rutaBaseDatos), 'el archivo de la base de datos debe existir en disco');

    const segunda = await iniciarServidor({ rutaBaseDatos });
    try {
      const login = await segunda.peticion('/api/auth/login', { metodo: 'POST', cuerpo: { usuario: 'persiste_01', contrasena: 'clave2026' } });
      assert.equal(login.status, 200);
    } finally {
      await segunda.detener();
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
});
