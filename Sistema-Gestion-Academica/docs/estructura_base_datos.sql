-- Estructura de la base de datos del Sistema de Gestión Académica
-- Motor: SQLite (módulo node:sqlite de Node.js 22.13 o superior)
-- Archivo que usa la aplicación: data/usuarios.db
-- Generado a partir del código de src/baseDatos.js.
--
-- Cómo cargarlo en un archivo nuevo (vacío):
--   sqlite3 data/usuarios.db < database/estructura.sql
-- Al iniciar la aplicación, si la tabla de programas está vacía, se cargan los mismos programas de abajo.

-- Tabla: estudiantes
CREATE TABLE estudiantes (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      nombres          TEXT NOT NULL,
      documento        TEXT NOT NULL UNIQUE,
      correo           TEXT NOT NULL,
      fecha_nacimiento TEXT NOT NULL,
      programa         TEXT NOT NULL,
      fecha_registro   TEXT NOT NULL
    );

-- Tabla: programas
CREATE TABLE programas (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE
    );

-- Tabla: usuarios
CREATE TABLE usuarios (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario        TEXT NOT NULL UNIQUE,
      salt           TEXT NOT NULL,
      hash           TEXT NOT NULL,
      fecha_registro TEXT NOT NULL
    );

-- Datos iniciales: programas académicos
INSERT INTO programas (nombre) VALUES ('Análisis y Desarrollo de Software (ADSO)');
INSERT INTO programas (nombre) VALUES ('Gestión Contable y Financiera');
INSERT INTO programas (nombre) VALUES ('Gestión Empresarial');
INSERT INTO programas (nombre) VALUES ('Sistemas Informáticos');
INSERT INTO programas (nombre) VALUES ('Mercadeo y Negocios Internacionales');
