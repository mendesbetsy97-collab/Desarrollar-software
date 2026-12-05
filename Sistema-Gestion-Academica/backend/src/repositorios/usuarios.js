// Repositorio de usuarios: guarda y consulta las cuentas de la tabla "usuarios".
// Las consultas son preparadas: los valores se envían como parámetros, así se evita la inyección SQL.
export function crearRepositorioUsuarios(db) {
  const consultaBuscar = db.prepare(
    'SELECT id, usuario, salt, hash, fecha_registro AS fechaRegistro FROM usuarios WHERE usuario = ?'
  );
  const consultaCrear = db.prepare(
    'INSERT INTO usuarios (usuario, salt, hash, fecha_registro) VALUES (?, ?, ?, ?)'
  );

  return {
    // Devuelve el usuario con ese nombre o null si no existe.
    buscar(nombre) {
      return consultaBuscar.get(nombre) ?? null;
    },
    // Guarda un usuario nuevo. Devuelve false si el nombre ya existe.
    crear({ usuario, salt, hash, fechaRegistro }) {
      try {
        consultaCrear.run(usuario, salt, hash, fechaRegistro);
        return true;
      } catch (error) {
        if (String(error.message).includes('UNIQUE')) return false;
        throw error;
      }
    },
  };
}
