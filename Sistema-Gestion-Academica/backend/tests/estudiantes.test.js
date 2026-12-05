// Pruebas del servicio de estudiantes (todas las peticiones llevan el token de sesión).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { iniciarServidor, ADSO, SISTEMAS } from './ayudas.js';

const maria = { nombres: 'María Fernanda Gómez', documento: '1020304050', correo: 'maria@correo.com', fechaNacimiento: '2003-05-14', programa: ADSO };
const juan = { nombres: 'Juan Carlos Pérez', documento: '1098123456', correo: 'juan@correo.com', fechaNacimiento: '2001-11-02', programa: SISTEMAS };

let api;
let token;
let idMaria;
let idJuan;

before(async () => {
  api = await iniciarServidor();
  token = await api.obtenerToken();
});
after(() => api.detener());

const pedir = (ruta, opciones = {}) => api.peticion(ruta, { ...opciones, token });

// ---------- CREAR ----------

test('EST-01: registra un estudiante válido y responde 201', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: maria });
  assert.equal(r.status, 201);
  assert.equal(r.datos.mensaje, 'Estudiante registrado correctamente.');
  assert.equal(typeof r.datos.estudiante.id, 'number');
  assert.match(r.datos.estudiante.fechaRegistro, /^\d{4}-\d{2}-\d{2}$/);
  idMaria = r.datos.estudiante.id;
});

test('EST-02: registra un segundo estudiante', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: juan });
  assert.equal(r.status, 201);
  idJuan = r.datos.estudiante.id;
});

test('EST-03: no permite dos estudiantes con el mismo documento (409)', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...juan, documento: maria.documento } });
  assert.equal(r.status, 409);
  assert.equal(r.datos.error, 'Ya existe un estudiante registrado con este documento.');
});

test('EST-04: rechaza un nombre que contiene números (400)', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, nombres: 'Juan123 Pérez', documento: '1555555555' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('El nombre no puede contener números.'));
});

test('EST-05: rechaza una fecha de nacimiento futura (400)', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, documento: '1666666666', fechaNacimiento: '2999-01-01' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('La fecha de nacimiento no puede ser una fecha futura.'));
});

test('EST-06: rechaza un programa que no está en la lista (400)', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, documento: '1777777777', programa: 'Inventado' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('Debe indicar un programa académico válido.'));
});

test('EST-07: rechaza un correo con formato inválido (400)', async () => {
  const r = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, documento: '1888888888', correo: 'usuario@correo' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.detalles.includes('El correo electrónico no tiene un formato válido.'));
});

test('EST-08: rechaza un documento con letras o demasiado corto (400)', async () => {
  const letras = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, documento: '12AB' } });
  assert.ok(letras.datos.detalles.includes('El documento solo puede contener números.'));
  const corto = await pedir('/api/estudiantes', { metodo: 'POST', cuerpo: { ...maria, documento: '12345' } });
  assert.ok(corto.datos.detalles.includes('El documento debe tener entre 6 y 10 dígitos.'));
});

// ---------- CONSULTAR Y BUSCAR ----------

test('EST-09: lista todos los estudiantes registrados', async () => {
  const r = await pedir('/api/estudiantes');
  assert.equal(r.status, 200);
  assert.equal(r.datos.total, 2);
  assert.equal(r.datos.estudiantes.length, 2);
});

test('EST-10: busca por parte del nombre', async () => {
  const r = await pedir('/api/estudiantes?buscar=fernanda');
  assert.equal(r.datos.total, 1);
  assert.equal(r.datos.estudiantes[0].id, idMaria);
});

test('EST-11: busca por parte del documento', async () => {
  const r = await pedir('/api/estudiantes?buscar=1098');
  assert.equal(r.datos.total, 1);
  assert.equal(r.datos.estudiantes[0].id, idJuan);
});

test('EST-12: una búsqueda sin coincidencias devuelve lista vacía', async () => {
  const r = await pedir('/api/estudiantes?buscar=zzzz');
  assert.equal(r.status, 200);
  assert.equal(r.datos.total, 0);
});

test('EST-13: consulta un estudiante por su id', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`);
  assert.equal(r.status, 200);
  assert.equal(r.datos.estudiante.nombres, maria.nombres);
});

test('EST-14: un id que no existe responde 404', async () => {
  const r = await pedir('/api/estudiantes/999999');
  assert.equal(r.status, 404);
  assert.equal(r.datos.error, 'Estudiante no encontrado.');
});

test('EST-15: un id que no es número responde 400', async () => {
  const r = await pedir('/api/estudiantes/abc');
  assert.equal(r.status, 400);
  assert.equal(r.datos.error, 'El identificador debe ser un número entero.');
});

// ---------- ACTUALIZAR ----------

test('EST-16: actualiza el correo de un estudiante (200)', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`, { metodo: 'PUT', cuerpo: { ...maria, correo: 'maria.gomez@correo.com' } });
  assert.equal(r.status, 200);
  assert.equal(r.datos.estudiante.correo, 'maria.gomez@correo.com');
});

test('EST-17: el estudiante puede conservar su mismo documento al actualizarse', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`, { metodo: 'PUT', cuerpo: maria });
  assert.equal(r.status, 200);
});

test('EST-18: no permite usar el documento de otro estudiante (409)', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`, { metodo: 'PUT', cuerpo: { ...maria, documento: juan.documento } });
  assert.equal(r.status, 409);
});

test('EST-19: actualizar un estudiante que no existe responde 404', async () => {
  const r = await pedir('/api/estudiantes/999999', { metodo: 'PUT', cuerpo: maria });
  assert.equal(r.status, 404);
});

test('EST-20: la actualización valida los datos (400)', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`, { metodo: 'PUT', cuerpo: { ...maria, nombres: 'Ab' } });
  assert.equal(r.status, 400);
});

// ---------- ELIMINAR ----------

test('EST-21: elimina un estudiante (200) y ya no aparece', async () => {
  const r = await pedir(`/api/estudiantes/${idJuan}`, { metodo: 'DELETE' });
  assert.equal(r.status, 200);
  assert.equal(r.datos.mensaje, 'Estudiante eliminado correctamente.');
  const consulta = await pedir(`/api/estudiantes/${idJuan}`);
  assert.equal(consulta.status, 404);
});

test('EST-22: eliminar un estudiante que no existe responde 404', async () => {
  const r = await pedir(`/api/estudiantes/${idJuan}`, { metodo: 'DELETE' });
  assert.equal(r.status, 404);
});

test('EST-23: usar PATCH sobre un estudiante responde 405', async () => {
  const r = await pedir(`/api/estudiantes/${idMaria}`, { metodo: 'PATCH', cuerpo: {} });
  assert.equal(r.status, 405);
});

// ---------- PERSISTENCIA ----------

test('PER-02: los estudiantes se conservan después de reiniciar el servicio', async () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'sga-'));
  const rutaBaseDatos = join(carpeta, 'academico.db');
  try {
    const primera = await iniciarServidor({ rutaBaseDatos });
    const t1 = await primera.obtenerToken();
    const alta = await primera.peticion('/api/estudiantes', { metodo: 'POST', cuerpo: maria, token: t1 });
    assert.equal(alta.status, 201);
    await primera.detener();

    const segunda = await iniciarServidor({ rutaBaseDatos });
    try {
      const t2 = await segunda.obtenerToken(); // el usuario ya existe; solo inicia sesión
      const lista = await segunda.peticion('/api/estudiantes?buscar=fernanda', { token: t2 });
      assert.equal(lista.datos.total, 1);
      assert.equal(lista.datos.estudiantes[0].documento, maria.documento);
    } finally {
      await segunda.detener();
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
});
