// Repositorio de programas académicos (tabla "programas").
// Un estudiante guarda el nombre de su programa; por eso, al renombrar un programa
// se actualizan también los estudiantes que lo tienen asignado.
export const PROGRAMAS_INICIALES = [
  'Análisis y Desarrollo de Software (ADSO)',
  'Gestión Contable y Financiera',
  'Gestión Empresarial',
  'Sistemas Informáticos',
  'Mercadeo y Negocios Internacionales',
];

export function crearRepositorioProgramas(db) {
  const listarSQL = db.prepare('SELECT id, nombre FROM programas ORDER BY id');
  const obtenerSQL = db.prepare('SELECT id, nombre FROM programas WHERE id = ?');
  const porNombreSQL = db.prepare('SELECT id FROM programas WHERE nombre = ?');
  const insertarSQL = db.prepare('INSERT INTO programas (nombre) VALUES (?)');
  const actualizarSQL = db.prepare('UPDATE programas SET nombre = ? WHERE id = ?');
  const renombrarEstudiantesSQL = db.prepare('UPDATE estudiantes SET programa = ? WHERE programa = ?');
  const eliminarSQL = db.prepare('DELETE FROM programas WHERE id = ?');
  const contarEstudiantesSQL = db.prepare('SELECT COUNT(*) AS n FROM estudiantes WHERE programa = ?');

  return {
    listar: () => listarSQL.all(),
    nombres: () => listarSQL.all().map((p) => p.nombre),
    obtener: (id) => obtenerSQL.get(id) ?? null,

    // True si otro programa (distinto de idActual) ya tiene ese nombre.
    nombreOcupado(nombre, idActual = null) {
      const fila = porNombreSQL.get(nombre);
      return fila !== undefined && fila.id !== idActual;
    },

    // Crea un programa y devuelve su id.
    crear: (nombre) => Number(insertarSQL.run(nombre).lastInsertRowid),

    // Cambia el nombre del programa y, en la misma transacción, el de sus estudiantes.
    actualizar(id, nombre) {
      const anterior = obtenerSQL.get(id);
      db.exec('BEGIN');
      try {
        actualizarSQL.run(nombre, id);
        renombrarEstudiantesSQL.run(nombre, anterior.nombre);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },

    cantidadEstudiantes: (nombre) => contarEstudiantesSQL.get(nombre).n,
    eliminar: (id) => eliminarSQL.run(id).changes > 0,
  };
}
