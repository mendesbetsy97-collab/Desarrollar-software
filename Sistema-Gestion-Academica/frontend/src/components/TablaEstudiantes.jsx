// Tabla con la lista de estudiantes y los botones para editar o eliminar cada uno.
// React muestra los valores como texto (no como HTML), así se evita la inyección de código.
import { Link } from 'react-router-dom';

export default function TablaEstudiantes({ estudiantes, alEliminar }) {
  return (
    <div className="tabla-scroll">
      <table>
        <thead>
          <tr>
            <th>Nombres</th>
            <th>Documento</th>
            <th>Correo</th>
            <th>Fecha de nacimiento</th>
            <th>Programa</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {estudiantes.length === 0 ? (
            <tr>
              <td colSpan={6} className="vacio">No hay estudiantes que mostrar.</td>
            </tr>
          ) : (
            estudiantes.map((e) => (
              <tr key={e.id}>
                <td>{e.nombres}</td>
                <td>{e.documento}</td>
                <td>{e.correo}</td>
                <td>{e.fechaNacimiento}</td>
                <td>{e.programa}</td>
                <td className="acciones-fila">
                  <Link to={`/estudiantes/${e.id}/editar`} className="boton secundario pequeno">Editar</Link>
                  <button type="button" className="boton peligro pequeno" onClick={() => alEliminar(e)}>Eliminar</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
