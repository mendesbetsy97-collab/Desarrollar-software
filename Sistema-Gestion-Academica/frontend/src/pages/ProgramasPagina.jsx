// Vista de programas académicos: listar, crear, renombrar y eliminar.
import { useCallback, useEffect, useState } from 'react';
import { listarProgramas, crearPrograma, actualizarPrograma, eliminarPrograma } from '../services/programasServicio.js';
import FilaPrograma from '../components/FilaPrograma.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Tarjeta from '../components/Tarjeta.jsx';

export default function ProgramasPagina() {
  const [programas, setProgramas] = useState([]);
  const [nuevo, setNuevo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    listarProgramas()
      .then((datos) => setProgramas(datos.programas))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(cargar, [cargar]);

  // Ejecuta una operación, muestra su mensaje y recarga la lista. Devuelve true si salió bien.
  async function ejecutar(operacion) {
    try {
      const datos = await operacion();
      setMensaje(datos.mensaje);
      setError('');
      cargar();
      return true;
    } catch (e) {
      setError(e.message);
      setMensaje('');
      return false;
    }
  }

  async function agregar(evento) {
    evento.preventDefault();
    if (await ejecutar(() => crearPrograma(nuevo))) setNuevo('');
  }

  function eliminar(programa) {
    if (!window.confirm(`¿Eliminar el programa "${programa.nombre}"?`)) return;
    ejecutar(() => eliminarPrograma(programa.id));
  }

  return (
    <Tarjeta titulo="Programas académicos">
      <form className="fila-formulario" onSubmit={agregar}>
        <input aria-label="Nombre del nuevo programa" placeholder="Nombre del nuevo programa"
          value={nuevo} maxLength={80} onChange={(e) => setNuevo(e.target.value)} />
        <button type="submit" className="boton principal">Agregar programa</button>
      </form>
      <Mensaje tipo="ok">{mensaje}</Mensaje>
      <Mensaje tipo="error">{error}</Mensaje>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr><th>Id</th><th>Nombre</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {programas.map((p) => (
              <FilaPrograma key={`${p.id}-${p.nombre}`} programa={p}
                alGuardar={(id, nombre) => ejecutar(() => actualizarPrograma(id, nombre))}
                alEliminar={eliminar} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="ayuda">Al cambiar el nombre de un programa también se actualiza en sus estudiantes. Un programa con estudiantes asignados no se puede eliminar.</p>
    </Tarjeta>
  );
}
