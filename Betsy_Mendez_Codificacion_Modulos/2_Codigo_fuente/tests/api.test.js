// Pruebas automatizadas del servicio. Se ejecutan con: npm test
// Usan el módulo node:test que viene con Node.js y un servidor en memoria.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { crearServidor } from '../src/servidor.js';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let servidor;
let base;

// Antes de todas las pruebas, inicia el servidor en un puerto libre.
before(async () => {
  servidor = crearServidor();
  await new Promise((resolver) => servidor.listen(0, '127.0.0.1', resolver));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

// Al terminar, cierra el servidor.
after(() => new Promise((resolver) => servidor.close(resolver)));

// Envía una petición y devuelve el código HTTP y el cuerpo en JSON.
async function peticion(ruta, { metodo = 'POST', cuerpo } = {}) {
  const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
  if (cuerpo !== undefined) {
    opciones.body = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
  }
  const res = await fetch(base + ruta, opciones);
  return { status: res.status, datos: await res.json() };
}

// ---------- REGISTRO ----------

test('REG-01: registra un usuario válido y responde 201', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'betsy_mendez', contrasena: 'clave2026' } });
  assert.equal(r.status, 201);
  assert.equal(r.datos.mensaje, 'Registro exitoso.');
});

test('REG-02: no permite registrar el mismo usuario dos veces (sin importar mayúsculas)', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'BETSY_MENDEZ', contrasena: 'otraClave1' } });
  assert.equal(r.status, 409);
  assert.equal(r.datos.error, 'El usuario ya existe.');
});

test('REG-03: rechaza un usuario con caracteres no permitidos', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'juan perez!', contrasena: 'clave2026' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.some((d) => d.includes('El usuario debe tener')));
});

test('REG-04: rechaza un usuario demasiado corto', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'ana', contrasena: 'clave2026' } });
  assert.equal(r.status, 400);
});

test('REG-05: rechaza una contraseña menor a 8 caracteres', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'carlos01', contrasena: 'abc1' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La contraseña debe tener al menos 8 caracteres.'));
});

test('REG-06: rechaza una contraseña sin números', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'carlos02', contrasena: 'soloLetras' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La contraseña debe contener al menos una letra y un número.'));
});

test('REG-07: rechaza una contraseña de más de 64 caracteres', async () => {
  const r = await peticion('/api/registro', { cuerpo: { usuario: 'carlos03', contrasena: 'a1'.repeat(33) } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La contraseña no puede superar 64 caracteres.'));
});

test('REG-08: rechaza un registro sin usuario ni contraseña', async () => {
  const r = await peticion('/api/registro', { cuerpo: {} });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('El usuario es obligatorio.'));
  assert.ok(r.datos.detalles.includes('La contraseña es obligatoria.'));
});

// ---------- LOGIN ----------

test('LOG-01: inicio de sesión correcto responde 200 con mensaje de autenticación satisfactoria', async () => {
  const r = await peticion('/api/login', { cuerpo: { usuario: 'betsy_mendez', contrasena: 'clave2026' } });
  assert.equal(r.status, 200);
  assert.equal(r.datos.mensaje, 'Autenticación satisfactoria.');
});

test('LOG-02: el usuario no distingue mayúsculas al iniciar sesión', async () => {
  const r = await peticion('/api/login', { cuerpo: { usuario: 'Betsy_Mendez', contrasena: 'clave2026' } });
  assert.equal(r.status, 200);
});

test('LOG-03: contraseña incorrecta responde 401 con error de autenticación', async () => {
  const r = await peticion('/api/login', { cuerpo: { usuario: 'betsy_mendez', contrasena: 'claveMala9' } });
  assert.equal(r.status, 401);
  assert.match(r.datos.error, /Error en la autenticación/);
});

test('LOG-04: usuario inexistente responde 401 con el mismo error', async () => {
  const r = await peticion('/api/login', { cuerpo: { usuario: 'noexiste01', contrasena: 'clave2026' } });
  assert.equal(r.status, 401);
  assert.match(r.datos.error, /Error en la autenticación/);
});

test('LOG-05: login sin usuario o contraseña responde 400', async () => {
  const r = await peticion('/api/login', { cuerpo: { usuario: '' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('El usuario es obligatorio.'));
  assert.ok(r.datos.detalles.includes('La contraseña es obligatoria.'));
});

// ---------- ERRORES GENERALES ----------

test('ERR-01: un cuerpo que no es JSON válido responde 400', async () => {
  const r = await peticion('/api/login', { cuerpo: '{usuario: sin comillas' });
  assert.equal(r.status, 400);
  assert.equal(r.datos.error, 'El cuerpo de la petición debe ser JSON válido.');
});

test('ERR-02: un JSON que no es objeto (por ejemplo una lista) responde 400', async () => {
  const r = await peticion('/api/registro', { cuerpo: [1, 2, 3] });
  assert.equal(r.status, 400);
});

test('ERR-03: usar GET en /api/login responde 405', async () => {
  const r = await peticion('/api/login', { metodo: 'GET' });
  assert.equal(r.status, 405);
});

test('ERR-04: una ruta que no existe responde 404', async () => {
  const r = await peticion('/api/otra-ruta', { cuerpo: {} });
  assert.equal(r.status, 404);
});

// ---------- PERSISTENCIA ----------
// Estas pruebas comprueban que los datos se guardan en la base de datos del disco
// y que siguen existiendo después de reiniciar el servicio.

// Inicia un servicio usando un archivo de base de datos concreto.
async function iniciarEn(rutaArchivo) {
  const servidorTemp = crearServidor({ rutaArchivo });
  await new Promise((resolver) => servidorTemp.listen(0, '127.0.0.1', resolver));
  return { servidor: servidorTemp, base: `http://127.0.0.1:${servidorTemp.address().port}` };
}

// Detiene el servicio (y con él, la conexión a la base de datos).
async function detener(servidorTemp) {
  await new Promise((resolver) => servidorTemp.close(resolver));
}

// Envía una petición POST con un cuerpo JSON a una base concreta.
async function postJSON(base, ruta, cuerpo) {
  const res = await fetch(base + ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  return { status: res.status, datos: await res.json() };
}

test('PER-01: al iniciar el servicio se crea el archivo de la base de datos', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'auth-'));
  const ruta = join(carpeta, 'usuarios.db');
  const { servidor: temp } = await iniciarEn(ruta);
  try {
    assert.ok(existsSync(ruta), 'el archivo usuarios.db debe existir en disco');
  } finally {
    await detener(temp);
    rmSync(carpeta, { recursive: true, force: true });
  }
});

test('PER-02: un usuario registrado sigue existiendo después de reiniciar el servicio', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'auth-'));
  const ruta = join(carpeta, 'usuarios.db');
  try {
    // Primera ejecución: se registra el usuario y se detiene el servicio.
    const primera = await iniciarEn(ruta);
    const registro = await postJSON(primera.base, '/api/registro', { usuario: 'persiste_01', contrasena: 'clave2026' });
    assert.equal(registro.status, 201);
    await detener(primera.servidor);

    // Segunda ejecución: el usuario debe seguir disponible para iniciar sesión.
    const segunda = await iniciarEn(ruta);
    try {
      const login = await postJSON(segunda.base, '/api/login', { usuario: 'persiste_01', contrasena: 'clave2026' });
      assert.equal(login.status, 200);
      assert.equal(login.datos.mensaje, 'Autenticación satisfactoria.');

      // Y la base de datos sigue impidiendo registrar el mismo usuario otra vez.
      const repetido = await postJSON(segunda.base, '/api/registro', { usuario: 'persiste_01', contrasena: 'clave2026' });
      assert.equal(repetido.status, 409);
    } finally {
      await detener(segunda.servidor);
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
});
