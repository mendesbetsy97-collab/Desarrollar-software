// Vista para registrar un estudiante (/estudiantes/nuevo) o editarlo (/estudiantes/:id/editar).
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { obtenerEstudiante, crearEstudiante, actualizarEstudiante } from '../services/estudiantesServicio.js';
import { listarProgramas } from '../services/programasServicio.js';
import FormularioEstudiante, { ESTUDIANTE_VACIO } from '../components/FormularioEstudiante.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Tarjeta from '../components/Tarjeta.jsx';

export default function EstudianteFormularioPagina() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navegar = useNavigate();

  const [programas, setProgramas] = useState([]);
  const [inicial, setInicial] = useState(esEdicion ? null : ESTUDIANTE_VACIO);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  // Carga la lista de programas y, si se está editando, los datos del estudiante.
  useEffect(() => {
    listarProgramas()
      .then((datos) => setProgramas(datos.programas.map((p) => p.nombre)))
      .catch((e) => setError(e.message));

    if (esEdicion) {
      obtenerEstudiante(id)
        .then(({ estudiante }) => setInicial(estudiante))
        .catch((e) => setError(e.message));
    }
  }, [id, esEdicion]);

  async function guardar(datos) {
    setOcupado(true);
    setError('');
    try {
      const respuesta = esEdicion ? await actualizarEstudiante(id, datos) : await crearEstudiante(datos);
      navegar('/estudiantes', { state: { mensaje: respuesta.mensaje } });
    } catch (e) {
      setError(e.message);
      setOcupado(false);
    }
  }

  return (
    <Tarjeta titulo={esEdicion ? `Editar estudiante #${id}` : 'Registrar estudiante'}>
      {inicial ? (
        <FormularioEstudiante
          key={inicial.id ?? 'nuevo'}
          inicial={inicial}
          programas={programas}
          textoBoton={esEdicion ? 'Guardar cambios' : 'Registrar'}
          ocupado={ocupado}
          alEnviar={guardar}
          alCancelar={() => navegar('/estudiantes')}
        />
      ) : (
        !error && <p className="resumen">Cargando datos del estudiante…</p>
      )}
      <Mensaje tipo="error">{error}</Mensaje>
    </Tarjeta>
  );
}
