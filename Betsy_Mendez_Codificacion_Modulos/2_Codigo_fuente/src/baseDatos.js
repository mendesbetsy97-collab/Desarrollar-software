// Apertura de la base de datos SQLite y creación de sus tablas.
// Con una ruta de archivo, los datos quedan en disco y se conservan al reiniciar el servicio.
// Sin ruta (en las pruebas), la base de datos existe solo en memoria.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { PROGRAMAS_INICIALES } from './programas.js';

export function abrirBaseDatos(rutaArchivo = null) {
  let db;
  if (rutaArchivo) {
    mkdirSync(dirname(rutaArchivo), { recursive: true });
    db = new DatabaseSync(rutaArchivo);
  } else {
    db = new DatabaseSync(':memory:');
  }

  // Tabla de usuarios: autenticación.
  // Tabla de programas: catálogo de programas académicos. El nombre es único.
  // Tabla de estudiantes: datos académicos. El documento es único.
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario        TEXT NOT NULL UNIQUE,
      salt           TEXT NOT NULL,
      hash           TEXT NOT NULL,
      fecha_registro TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS programas (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS estudiantes (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      nombres          TEXT NOT NULL,
      documento        TEXT NOT NULL UNIQUE,
      correo           TEXT NOT NULL,
      fecha_nacimiento TEXT NOT NULL,
      programa         TEXT NOT NULL,
      fecha_registro   TEXT NOT NULL
    );
  `);

  // Si el catálogo de programas está vacío, se cargan los programas iniciales.
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM programas').get();
  if (n === 0) {
    const insertar = db.prepare('INSERT INTO programas (nombre) VALUES (?)');
    for (const nombre of PROGRAMAS_INICIALES) insertar.run(nombre);
  }
  return db;
}
