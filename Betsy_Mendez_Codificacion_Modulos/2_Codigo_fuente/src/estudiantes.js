// Repositorio de estudiantes: guarda y consulta los datos de la tabla "estudiantes".
const SELECCION = `SELECT id, nombres, documento, correo,
  fecha_nacimiento AS fechaNacimiento, programa, fecha_registro AS fechaRegistro
  FROM estudiantes`;

// Error propio que se lanza cuando la base de datos rechaza un documento repetido.
export class DocumentoDuplicadoError extends Error {
  constructor() {
    super('DOCUMENTO_DUPLICADO');
    this.name = 'DocumentoDuplicadoError';
  }
}

export function crearRepositorioEstudiantes(db) {
  const porId = db.prepare(`${SELECCION} WHERE id = ?`);
  const porDocumento = db.prepare('SELECT id FROM estudiantes WHERE documento = ?');
  const todos = db.prepare(`${SELECCION} ORDER BY id`);
  const filtrados = db.prepare(`${SELECCION} WHERE nombres LIKE ? OR documento LIKE ? ORDER BY id`);
  const insertar = db.prepare(
    'INSERT INTO estudiantes (nombres, documento, correo, fecha_nacimiento, programa, fecha_registro) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const modificar = db.prepare(
    'UPDATE estudiantes SET nombres = ?, documento = ?, correo = ?, fecha_nacimiento = ?, programa = ? WHERE id = ?'
  );
  const borrar = db.prepare('DELETE FROM estudiantes WHERE id = ?');

  // Ejecuta una operación y convierte el error de documento repetido en DocumentoDuplicadoError.
  function ejecutar(operacion) {
    try {
      return operacion();
    } catch (error) {
      if (String(error.message).includes('UNIQUE')) throw new DocumentoDuplicadoError();
      throw error;
    }
  }

  return {
    // Lista todos los estudiantes, o los que contengan el texto en el nombre o en el documento.
    listar(texto = '') {
      const t = texto.trim();
      if (!t) return todos.all();
      const patron = `%${t}%`;
      return filtrados.all(patron, patron);
    },
    obtener(id) {
      return porId.get(id) ?? null;
    },
    // True si otro estudiante (distinto de idActual) ya tiene ese documento.
    documentoOcupado(documento, idActual = null) {
      const fila = porDocumento.get(documento);
      return fila !== undefined && fila.id !== idActual;
    },
    crear(e) {
      const r = ejecutar(() =>
        insertar.run(e.nombres, e.documento, e.correo, e.fechaNacimiento, e.programa, e.fechaRegistro)
      );
      return Number(r.lastInsertRowid);
    },
    actualizar(id, e) {
      const r = ejecutar(() =>
        modificar.run(e.nombres, e.documento, e.correo, e.fechaNacimiento, e.programa, id)
      );
      return r.changes > 0;
    },
    eliminar(id) {
      return borrar.run(id).changes > 0;
    },
  };
}
