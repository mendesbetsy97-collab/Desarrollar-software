// Encabezado con el nombre del sistema, el menú de navegación y el usuario con sesión.
import { NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext.jsx';

export default function Encabezado() {
  const { autenticado, usuario, salir } = useSesion();
  const navegar = useNavigate();

  function cerrarSesion() {
    salir();
    navegar('/login');
  }

  return (
    <header className="encabezado">
      <div className="encabezado-marca">
        <h1>Sistema de Gestión Académica</h1>
        <p>{autenticado ? `Sesión iniciada como ${usuario}` : 'Sin sesión iniciada'}</p>
      </div>

      {autenticado && (
        <nav className="menu" aria-label="Menú principal">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/estudiantes">Estudiantes</NavLink>
          <NavLink to="/programas">Programas</NavLink>
          <button type="button" className="boton-salir" onClick={cerrarSesion}>Cerrar sesión</button>
        </nav>
      )}
    </header>
  );
}
