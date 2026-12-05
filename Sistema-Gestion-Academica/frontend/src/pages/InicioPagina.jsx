// Vista de inicio: resumen con el total de estudiantes y de programas, y accesos rápidos.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSesion } from '../context/SesionContext.jsx';
import { listarEstudiantes } from '../services/estudiantesServicio.js';
import { listarProgramas } from '../services/programasServicio.js';
import Mensaje from '../components/Mensaje.jsx';

export default function InicioPagina() {
  const { usuario } = useSesion();
  const [totales, setTotales] = useState({ estudiantes: '…', programas: '…' });
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([listarEstudiantes(), listarProgramas()])
      .then(([e, p]) => setTotales({ estudiantes: e.total, programas: p.total }))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h2 className="titulo-pagina">Bienvenido, {usuario}</h2>
      <Mensaje tipo="error">{error}</Mensaje>
      <div className="resumen-tarjetas">
        <Link to="/estudiantes" className="tarjeta tarjeta-resumen">
          <span className="cifra">{totales.estudiantes}</span>
          <span>Estudiantes registrados</span>
        </Link>
        <Link to="/programas" className="tarjeta tarjeta-resumen">
          <span className="cifra">{totales.programas}</span>
          <span>Programas académicos</span>
        </Link>
        <Link to="/estudiantes/nuevo" className="tarjeta tarjeta-resumen accion">
          <span className="cifra">+</span>
          <span>Registrar estudiante</span>
        </Link>
      </div>
    </>
  );
}
