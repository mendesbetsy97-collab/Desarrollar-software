// Estructura común de todas las vistas: encabezado arriba y la página actual debajo (<Outlet />).
import { Outlet } from 'react-router-dom';
import Encabezado from './Encabezado.jsx';

export default function Plantilla() {
  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Outlet />
      </main>
      <footer className="pie">Sistema de Gestión Académica · Coordinación académica</footer>
    </>
  );
}
