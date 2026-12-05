// Pruebas del servicio de programas académicos (CRUD completo).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor, ADSO } from './ayudas.js';

let api;
let token;
let idNuevo;

before(async () => {
  api = await iniciarServidor();
  token = await api.obtenerToken();
});
after(() => api.detener());

const pedir = (ruta, opciones = {}) => api.peticion(ruta, { ...opciones, token });

test('PRG-01: lista los programas con id y nombre', async () => {
  const r = await pedir('/api/programas');
  assert.equal(r.status, 200);
  assert.equal(r.datos.total, 5);
  assert.deepEqual(r.datos.programas[0], { id: 1, nombre: ADSO });
});

test('PRG-02: consulta un programa por id (200)', async () => {
  const r = await pedir('/api/programas/1');
  assert.equal(r.status, 200);
  assert.equal(r.datos.programa.nombre, ADSO);
});

test('PRG-03: consultar un programa que no existe responde 404', async () => {
  const r = await pedir('/api/programas/999');
  assert.equal(r.status, 404);
  assert.equal(r.datos.error, 'Programa no encontrado.');
});

test('PRG-04: un id que no es número responde 400', async () => {
  const r = await pedir('/api/programas/abc');
  assert.equal(r.status, 400);
});

test('PRG-05: crea un programa nuevo (201) quitando espacios sobrantes', async () => {
  const r = await pedir('/api/programas', { metodo: 'POST', cuerpo: { nombre: '  Desarrollo   Multimedia  ' } });
  assert.equal(r.status, 201);
  assert.equal(r.datos.programa.nombre, 'Desarrollo Multimedia');
  idNuevo = r.datos.programa.id;
});

test('PRG-06: no permite crear un programa con nombre repetido (409) ni muy corto (400)', async () => {
  const repetido = await pedir('/api/programas', { metodo: 'POST', cuerpo: { nombre: ADSO } });
  assert.equal(repetido.status, 409);
  const corto = await pedir('/api/programas', { metodo: 'POST', cuerpo: { nombre: 'Abc' } });
  assert.equal(corto.status, 400);
});

test('PRG-07: no permite renombrar con un nombre que ya tiene otro programa (409)', async () => {
  const r = await pedir('/api/programas/4', { metodo: 'PUT', cuerpo: { nombre: ADSO } });
  assert.equal(r.status, 409);
});

test('PRG-08: renombra un programa y también a sus estudiantes (200)', async () => {
  await pedir('/api/estudiantes', {
    metodo: 'POST',
    cuerpo: { nombres: 'Ana Lucía Torres', documento: '1030405060', correo: 'ana@correo.com', fechaNacimiento: '2002-02-02', programa: ADSO },
  });
  const r = await pedir('/api/programas/1', { metodo: 'PUT', cuerpo: { nombre: 'ADSO Renombrado' } });
  assert.equal(r.status, 200);
  assert.equal(r.datos.programa.nombre, 'ADSO Renombrado');

  const estudiantes = await pedir('/api/estudiantes?buscar=Ana');
  assert.equal(estudiantes.datos.estudiantes[0].programa, 'ADSO Renombrado');
});

test('PRG-09: no se puede eliminar un programa que tiene estudiantes (409)', async () => {
  const r = await pedir('/api/programas/1', { metodo: 'DELETE' });
  assert.equal(r.status, 409);
  assert.match(r.datos.error, /estudiantes asignados/);
});

test('PRG-10: elimina un programa sin estudiantes (200) y luego ya no existe', async () => {
  const r = await pedir(`/api/programas/${idNuevo}`, { metodo: 'DELETE' });
  assert.equal(r.status, 200);
  const consulta = await pedir(`/api/programas/${idNuevo}`);
  assert.equal(consulta.status, 404);
});

test('PRG-11: POST sobre un programa por id responde 405', async () => {
  const r = await pedir('/api/programas/1', { metodo: 'POST', cuerpo: {} });
  assert.equal(r.status, 405);
});
