// Una fila de la tabla de programas. Permite cambiar el nombre en la misma fila o eliminar el programa.
import { useState } from 'react';

export default function FilaPrograma({ programa, alGuardar, alEliminar }) {
  const [editando, setEditando] = useState(false);
  const [nombre, setNombre] = useState(programa.nombre);

  async function guardar(evento) {
    evento.preventDefault();
    const ok = await alGuardar(programa.id, nombre);
    if (ok) setEditando(false);
  }

  function cancelar() {
    setNombre(programa.nombre);
    setEditando(false);
  }

  return (
    <tr>
      <td>{programa.id}</td>
      <td>
        {editando ? (
          <form className="edicion-en-linea" onSubmit={guardar} id={`form-programa-${programa.id}`}>
            <input aria-label="Nuevo nombre del programa" value={nombre} maxLength={80}
              onChange={(e) => setNombre(e.target.value)} autoFocus />
          </form>
        ) : (
          programa.nombre
        )}
      </td>
      <td className="acciones-fila">
        {editando ? (
          <>
            <button type="submit" form={`form-programa-${programa.id}`} className="boton principal pequeno">Guardar</button>
            <button type="button" className="boton secundario pequeno" onClick={cancelar}>Cancelar</button>
          </>
        ) : (
          <>
            <button type="button" className="boton secundario pequeno" onClick={() => setEditando(true)}>Editar</button>
            <button type="button" className="boton peligro pequeno" onClick={() => alEliminar(programa)}>Eliminar</button>
          </>
        )}
      </td>
    </tr>
  );
}
