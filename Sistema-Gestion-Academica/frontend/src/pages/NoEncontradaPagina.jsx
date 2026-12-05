// Vista para rutas que no existen.
import { Link } from 'react-router-dom';
import Tarjeta from '../components/Tarjeta.jsx';

export default function NoEncontradaPagina() {
  return (
    <div className="centrado">
      <Tarjeta titulo="Página no encontrada">
        <p>La dirección que buscas no existe.</p>
        <Link to="/" className="boton principal">Volver al inicio</Link>
      </Tarjeta>
    </div>
  );
}
