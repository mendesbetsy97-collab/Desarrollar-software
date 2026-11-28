// Pruebas del CRUD de programas académicos (consulta, actualización y eliminación por id).
// Ejecutar con: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { crearServidor } from '../src/servidor.js';

const ADSO = 'Análisis y Desarrollo de Software (ADSO)';
let servidor;
let base;

before(async () => {
  servidor = crearServidor();
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(() => new Promise((r) => servidor.close(r)));

async function peticion(ruta, { metodo = 'GET', cuerpo } = {}) {
  const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
  if (cuerpo !== undefined) opciones.body = JSON.stringify(cuerpo);
  const res = await fetch(base + ruta, opciones);
  return { status: res.status, datos: await res.json() };
}

test('PRG-01: consulta un programa por id (200)', async () => {
  const r = await peticion('/api/programas/1');
  assert.equal(r.status, 200);
  assert.equal(r.datos.programa.nombre, ADSO);
});

test('PRG-02: consultar un programa que no existe responde 404', async () => {
  const r = await peticion('/api/programas/999');
  assert.equal(r.status, 404);
  assert.equal(r.datos.error, 'Programa no encontrado.');
});

test('PRG-03: un id que no es número responde 400', async () => {
  const r = await peticion('/api/programas/abc');
  assert.equal(r.status, 400);
});

test('PRG-04: no permite un nombre que ya existe en otro programa (409)', async () => {
  const r = await peticion('/api/programas/4', { metodo: 'PUT', cuerpo: { nombre: ADSO } });
  assert.equal(r.status, 409);
});

test('PRG-05: actualiza el nombre de un programa y de sus estudiantes (200)', async () => {
  await peticion('/api/estudiantes', {
    metodo: 'POST',
    cuerpo: { nombres: 'Ana Lucía Torres', documento: '1030405060', correo: 'ana@correo.com', fechaNacimiento: '2002-02-02', programa: ADSO },
  });
  const r = await peticion('/api/programas/1', { metodo: 'PUT', cuerpo: { nombre: 'ADSO Renombrado' } });
  assert.equal(r.status, 200);
  assert.equal(r.datos.programa.nombre, 'ADSO Renombrado');

  const estudiantes = await peticion('/api/estudiantes?buscar=Ana');
  assert.equal(estudiantes.datos.estudiantes[0].programa, 'ADSO Renombrado');
});

test('PRG-06: no se puede eliminar un programa que tiene estudiantes (409)', async () => {
  const r = await peticion('/api/programas/1', { metodo: 'DELETE' });
  assert.equal(r.status, 409);
  assert.match(r.datos.error, /estudiantes asignados/);
});

test('PRG-07: elimina un programa sin estudiantes (200) y luego ya no existe', async () => {
  const r = await peticion('/api/programas/5', { metodo: 'DELETE' });
  assert.equal(r.status, 200);
  const consulta = await peticion('/api/programas/5');
  assert.equal(consulta.status, 404);
});

test('PRG-08: POST sobre un programa por id responde 405', async () => {
  const r = await peticion('/api/programas/1', { metodo: 'POST', cuerpo: {} });
  assert.equal(r.status, 405);
});
