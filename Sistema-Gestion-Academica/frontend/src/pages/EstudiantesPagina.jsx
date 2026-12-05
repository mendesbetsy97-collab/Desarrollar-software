// Vista del listado de estudiantes: búsqueda, tabla y eliminación.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { listarEstudiantes, eliminarEstudiante } from '../services/estudiantesServicio.js';
import BuscadorEstudiantes from '../components/BuscadorEstudiantes.jsx';
import TablaEstudiantes from '../components/TablaEstudiantes.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Tarjeta from '../components/Tarjeta.jsx';

export default function EstudiantesPagina() {
  const ubicacion = useLocation();
  const [busqueda, setBusqueda] = useState('');
  const [estudiantes, setEstudiantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  // El formulario puede volver a esta vista con un mensaje de éxito.
  const [mensaje, setMensaje] = useState(ubicacion.state?.mensaje ?? '');
  const [error, setError] = useState('');
  const [recargar, setRecargar] = useState(0);

  // Consulta la API cada vez que cambia la búsqueda (con una pequeña espera para no saturarla).
  useEffect(() => {
    let vigente = true;
    const espera = setTimeout(() => {
      listarEstudiantes(busqueda.trim())
        .then((datos) => { if (vigente) { setEstudiantes(datos.estudiantes); setError(''); } })
        .catch((e) => { if (vigente) setError(e.message); })
        .finally(() => { if (vigente) setCargando(false); });
    }, 250);
    return () => { vigente = false; clearTimeout(espera); };
  }, [busqueda, recargar]);

  async function eliminar(estudiante) {
    if (!window.confirm(`¿Eliminar a ${estudiante.nombres}? Esta acción no se puede deshacer.`)) return;
    try {
      const datos = await eliminarEstudiante(estudiante.id);
      setMensaje(datos.mensaje);
      setError('');
      setRecargar((n) => n + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <Tarjeta
      titulo="Estudiantes"
      acciones={<Link to="/estudiantes/nuevo" className="boton principal">+ Registrar estudiante</Link>}
    >
      <div className="barra">
        <BuscadorEstudiantes valor={busqueda} alCambiar={setBusqueda} />
        <p className="resumen">{cargando ? 'Cargando…' : `Total de estudiantes: ${estudiantes.length}`}</p>
      </div>
      <Mensaje tipo="ok">{mensaje}</Mensaje>
      <Mensaje tipo="error">{error}</Mensaje>
      <TablaEstudiantes estudiantes={estudiantes} alEliminar={eliminar} />
    </Tarjeta>
  );
}
