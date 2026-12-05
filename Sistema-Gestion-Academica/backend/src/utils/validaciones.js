// Reglas de validación de los datos que llegan al servicio.
// Cada función devuelve una lista de errores. Si la lista está vacía, los datos son válidos.
// Las usa el middleware validarCuerpo antes de llegar al controlador.

// ---------- Autenticación ----------
// El usuario debe tener entre 4 y 20 caracteres: letras, números o guion bajo.
const REGEX_USUARIO = /^[a-zA-Z0-9_]{4,20}$/;

// ---------- Estudiantes ----------
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?: [A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/;
const REGEX_CORREO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;

// Fecha de hoy en formato AAAA-MM-DD (hora local del servidor).
export function hoyISO(fecha = new Date()) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Comprueba que la fecha exista realmente (por ejemplo, 2020-02-31 no existe).
function esFechaReal(texto) {
  const [y, m, d] = texto.split('-').map(Number);
  const fecha = new Date(y, m - 1, d);
  return fecha.getFullYear() === y && fecha.getMonth() === m - 1 && fecha.getDate() === d;
}

// Comprueba que el cuerpo sea un objeto JSON (no un texto, un número ni una lista).
export function esObjeto(datos) {
  return datos !== null && typeof datos === 'object' && !Array.isArray(datos);
}

// Quita espacios sobrantes y reduce los espacios repetidos a uno.
export function normalizarTexto(texto) {
  return texto.trim().replace(/\s+/g, ' ');
}

// Validaciones para el registro de un usuario nuevo.
export function validarRegistro(datos) {
  if (!esObjeto(datos)) {
    return ['El cuerpo debe ser un objeto JSON con los campos usuario y contraseña.'];
  }

  const errores = [];
  const usuario = typeof datos.usuario === 'string' ? datos.usuario.trim() : '';
  if (!usuario) {
    errores.push('El usuario es obligatorio.');
  } else if (!REGEX_USUARIO.test(usuario)) {
    errores.push('El usuario debe tener entre 4 y 20 caracteres y solo puede contener letras, números y guion bajo.');
  }

  const contrasena = datos.contrasena;
  if (typeof contrasena !== 'string' || contrasena === '') {
    errores.push('La contraseña es obligatoria.');
  } else {
    if (contrasena.length < 8) errores.push('La contraseña debe tener al menos 8 caracteres.');
    if (contrasena.length > 64) errores.push('La contraseña no puede superar 64 caracteres.');
    if (!/[A-Za-z]/.test(contrasena) || !/\d/.test(contrasena)) {
      errores.push('La contraseña debe contener al menos una letra y un número.');
    }
  }
  return errores;
}

// Validaciones para el inicio de sesión: solo revisa que los campos existan.
export function validarLogin(datos) {
  if (!esObjeto(datos)) {
    return ['El cuerpo debe ser un objeto JSON con los campos usuario y contraseña.'];
  }
  const errores = [];
  if (typeof datos.usuario !== 'string' || !datos.usuario.trim()) {
    errores.push('El usuario es obligatorio.');
  }
  if (typeof datos.contrasena !== 'string' || datos.contrasena === '') {
    errores.push('La contraseña es obligatoria.');
  }
  return errores;
}

// Quita espacios sobrantes y deja solo los datos que se guardan del estudiante.
export function normalizarEstudiante(datos) {
  return {
    nombres: normalizarTexto(datos.nombres),
    documento: datos.documento.trim(),
    correo: datos.correo.trim(),
    fechaNacimiento: datos.fechaNacimiento.trim(),
    programa: datos.programa,
  };
}

// Validaciones de formato de los datos de un estudiante.
// La revisión de documento repetido la hace el controlador, porque necesita consultar la base de datos.
export function validarEstudiante(datos, hoy = hoyISO(), programasValidos = []) {
  if (!esObjeto(datos)) {
    return ['El cuerpo debe ser un objeto JSON con los datos del estudiante.'];
  }
  const errores = [];

  // Nombre: entre 3 y 60 caracteres, solo letras y espacios.
  const nombres = typeof datos.nombres === 'string' ? normalizarTexto(datos.nombres) : '';
  if (!nombres) {
    errores.push('El nombre es obligatorio.');
  } else if (nombres.length < 3 || nombres.length > 60) {
    errores.push('El nombre debe tener entre 3 y 60 caracteres.');
  } else if (/\d/.test(nombres)) {
    errores.push('El nombre no puede contener números.');
  } else if (!REGEX_NOMBRE.test(nombres)) {
    errores.push('El nombre solo puede contener letras y espacios.');
  }

  // Documento: solo números, entre 6 y 10 dígitos.
  const documento = typeof datos.documento === 'string' ? datos.documento.trim() : '';
  if (!documento) {
    errores.push('El número de documento es obligatorio.');
  } else if (!/^\d+$/.test(documento)) {
    errores.push('El documento solo puede contener números.');
  } else if (documento.length < 6 || documento.length > 10) {
    errores.push('El documento debe tener entre 6 y 10 dígitos.');
  }

  // Correo: formato válido y máximo 80 caracteres.
  const correo = typeof datos.correo === 'string' ? datos.correo.trim() : '';
  if (!correo) {
    errores.push('El correo electrónico es obligatorio.');
  } else if (correo.length > 80) {
    errores.push('El correo electrónico no puede superar 80 caracteres.');
  } else if (!REGEX_CORREO.test(correo)) {
    errores.push('El correo electrónico no tiene un formato válido.');
  }

  // Fecha de nacimiento: fecha real, con formato AAAA-MM-DD, no futura y no anterior a 1900.
  const fecha = typeof datos.fechaNacimiento === 'string' ? datos.fechaNacimiento.trim() : '';
  if (!fecha) {
    errores.push('La fecha de nacimiento es obligatoria.');
  } else if (!REGEX_FECHA.test(fecha)) {
    errores.push('La fecha de nacimiento debe tener el formato AAAA-MM-DD.');
  } else if (!esFechaReal(fecha)) {
    errores.push('La fecha de nacimiento no es una fecha válida.');
  } else if (Number(fecha.slice(0, 4)) < 1900) {
    errores.push('La fecha de nacimiento no puede ser anterior a 1900.');
  } else if (fecha > hoy) {
    errores.push('La fecha de nacimiento no puede ser una fecha futura.');
  }

  // Programa: debe estar en la lista de programas académicos.
  if (!programasValidos.includes(datos.programa)) {
    errores.push('Debe indicar un programa académico válido.');
  }

  return errores;
}

// Validaciones del nombre de un programa académico.
export function validarPrograma(datos) {
  if (!esObjeto(datos)) return ['El cuerpo debe ser un objeto JSON con el campo nombre.'];
  const nombre = typeof datos.nombre === 'string' ? normalizarTexto(datos.nombre) : '';
  if (!nombre) return ['El nombre del programa es obligatorio.'];
  if (nombre.length < 5 || nombre.length > 80) return ['El nombre del programa debe tener entre 5 y 80 caracteres.'];
  return [];
}
