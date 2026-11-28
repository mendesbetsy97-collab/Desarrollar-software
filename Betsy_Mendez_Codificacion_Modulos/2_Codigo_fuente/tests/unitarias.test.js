// Pruebas unitarias: prueban funciones aisladas (validaciones y seguridad), sin servidor ni base de datos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarRegistro, validarLogin, validarEstudiante, validarPrograma, normalizarTexto } from '../src/validaciones.js';
import { generarHash, verificarContrasena } from '../src/seguridad.js';

test('UNI-01: una contraseña válida no genera errores', () => {
  assert.deepEqual(validarRegistro({ usuario: 'betsy_1', contrasena: 'clave2026' }), []);
});

test('UNI-02: un usuario con espacios o signos produce error', () => {
  const errores = validarRegistro({ usuario: 'ana lopez!', contrasena: 'clave2026' });
  assert.equal(errores.length, 1);
});

test('UNI-03: la contraseña debe tener entre 8 y 64 caracteres', () => {
  assert.ok(validarRegistro({ usuario: 'ana_lopez', contrasena: 'abc1' }).includes('La contraseña debe tener al menos 8 caracteres.'));
  assert.ok(validarRegistro({ usuario: 'ana_lopez', contrasena: 'a1'.repeat(33) }).includes('La contraseña no puede superar 64 caracteres.'));
});

test('UNI-04: el inicio de sesión exige usuario y contraseña', () => {
  assert.equal(validarLogin({ usuario: '', contrasena: '' }).length, 2);
});

test('UNI-05: un estudiante válido no tiene errores', () => {
  const datos = { nombres: 'María Fernanda Gómez', documento: '1020304050', correo: 'maria@correo.com', fechaNacimiento: '2003-05-14', programa: 'Análisis y Desarrollo de Software (ADSO)' };
  assert.deepEqual(validarEstudiante(datos, '2026-11-18', ['Análisis y Desarrollo de Software (ADSO)']), []);
});

test('UNI-06: la fecha de nacimiento no puede ser futura ni inexistente', () => {
  const base = { nombres: 'Ana Lucía', documento: '1020304050', correo: 'ana@correo.com', programa: 'Sistemas', };
  assert.ok(validarEstudiante({ ...base, fechaNacimiento: '2999-01-01' }, '2026-11-18', ['Sistemas']).includes('La fecha de nacimiento no puede ser una fecha futura.'));
  assert.ok(validarEstudiante({ ...base, fechaNacimiento: '2020-02-31' }, '2026-11-18', ['Sistemas']).includes('La fecha de nacimiento no es una fecha válida.'));
});

test('UNI-07: el documento solo admite números de 6 a 10 dígitos', () => {
  const base = { nombres: 'Ana Lucía', correo: 'ana@correo.com', fechaNacimiento: '2003-05-14', programa: 'Sistemas' };
  assert.ok(validarEstudiante({ ...base, documento: '12AB5678' }, '2026-11-18', ['Sistemas']).includes('El documento solo puede contener números.'));
  assert.ok(validarEstudiante({ ...base, documento: '12345' }, '2026-11-18', ['Sistemas']).includes('El documento debe tener entre 6 y 10 dígitos.'));
});

test('UNI-08: el nombre no admite números ni caracteres especiales', () => {
  assert.equal(validarPrograma({ nombre: 'Ana' }).length, 1);
  const base = { documento: '1020304050', correo: 'a@b.co', fechaNacimiento: '2003-05-14', programa: 'Sistemas' };
  assert.ok(validarEstudiante({ ...base, nombres: 'Juan123' }, '2026-11-18', ['Sistemas']).includes('El nombre no puede contener números.'));
  assert.ok(validarEstudiante({ ...base, nombres: 'Juan<script>' }, '2026-11-18', ['Sistemas']).includes('El nombre solo puede contener letras y espacios.'));
});

test('UNI-09: normalizarTexto quita espacios sobrantes', () => {
  assert.equal(normalizarTexto('   Ana    Lucía  '), 'Ana Lucía');
});

test('UNI-10: el hash de una contraseña verifica la contraseña correcta y rechaza otra', () => {
  const { salt, hash } = generarHash('clave2026');
  assert.equal(verificarContrasena('clave2026', salt, hash), true);
  assert.equal(verificarContrasena('claveMala9', salt, hash), false);
});

test('UNI-11: el hash no guarda la contraseña en texto plano y cambia con cada sal', () => {
  const a = generarHash('clave2026');
  const b = generarHash('clave2026');
  assert.ok(!a.hash.includes('clave2026'));
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
});
