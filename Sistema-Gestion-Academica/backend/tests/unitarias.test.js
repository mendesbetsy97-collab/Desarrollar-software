// Pruebas unitarias: funciones aisladas (validaciones y seguridad), sin servidor ni base de datos.
import './ayudas.js'; // marca el entorno de pruebas
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarRegistro, validarLogin, validarEstudiante, validarPrograma, normalizarTexto } from '../src/utils/validaciones.js';
import { generarHash, verificarContrasena, generarToken, verificarToken } from '../src/utils/seguridad.js';

test('UNI-01: un registro válido no genera errores', () => {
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
  const datos = { nombres: 'María Fernanda Gómez', documento: '1020304050', correo: 'maria@correo.com', fechaNacimiento: '2003-05-14', programa: 'ADSO' };
  assert.deepEqual(validarEstudiante(datos, '2026-11-18', ['ADSO']), []);
});

test('UNI-06: la fecha de nacimiento no puede ser futura ni inexistente', () => {
  const base = { nombres: 'Ana Torres', documento: '1020304050', correo: 'ana@correo.com', programa: 'ADSO' };
  assert.ok(validarEstudiante({ ...base, fechaNacimiento: '2030-01-01' }, '2026-11-18', ['ADSO']).includes('La fecha de nacimiento no puede ser una fecha futura.'));
  assert.ok(validarEstudiante({ ...base, fechaNacimiento: '2020-02-31' }, '2026-11-18', ['ADSO']).includes('La fecha de nacimiento no es una fecha válida.'));
});

test('UNI-07: el cuerpo debe ser un objeto JSON', () => {
  assert.equal(validarEstudiante([1, 2]).length, 1);
  assert.equal(validarRegistro(null).length, 1);
});

test('UNI-08: el nombre del programa debe tener entre 5 y 80 caracteres', () => {
  assert.deepEqual(validarPrograma({ nombre: 'Gestión Empresarial' }), []);
  assert.equal(validarPrograma({ nombre: 'Abc' }).length, 1);
  assert.equal(validarPrograma({}).length, 1);
});

test('UNI-09: normalizarTexto quita espacios sobrantes', () => {
  assert.equal(normalizarTexto('  Gestión    Empresarial  '), 'Gestión Empresarial');
});

test('UNI-10: el hash verifica la contraseña correcta y rechaza la incorrecta', () => {
  const { salt, hash } = generarHash('clave2026');
  assert.notEqual(hash, 'clave2026');
  assert.equal(verificarContrasena('clave2026', salt, hash), true);
  assert.equal(verificarContrasena('otraClave1', salt, hash), false);
});

test('UNI-11: el token de sesión guarda el usuario y detecta alteraciones', () => {
  const token = generarToken('betsy_mendez');
  assert.equal(verificarToken(token).usuario, 'betsy_mendez');
  assert.throws(() => verificarToken(token + 'x'));
});
