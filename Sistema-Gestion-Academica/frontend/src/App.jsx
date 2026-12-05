// Define las vistas (páginas) de la aplicación y a qué ruta corresponde cada una.
import { Navigate, Route, Routes } from 'react-router-dom';
import Plantilla from './components/Plantilla.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import LoginPagina from './pages/LoginPagina.jsx';
import RegistroPagina from './pages/RegistroPagina.jsx';
import InicioPagina from './pages/InicioPagina.jsx';
import EstudiantesPagina from './pages/EstudiantesPagina.jsx';
import EstudianteFormularioPagina from './pages/EstudianteFormularioPagina.jsx';
import ProgramasPagina from './pages/ProgramasPagina.jsx';
import NoEncontradaPagina from './pages/NoEncontradaPagina.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Plantilla />}>
        {/* Vistas públicas */}
        <Route path="/login" element={<LoginPagina />} />
        <Route path="/registro" element={<RegistroPagina />} />

        {/* Vistas que requieren sesión iniciada */}
        <Route element={<RutaProtegida />}>
          <Route path="/" element={<InicioPagina />} />
          <Route path="/estudiantes" element={<EstudiantesPagina />} />
          <Route path="/estudiantes/nuevo" element={<EstudianteFormularioPagina />} />
          <Route path="/estudiantes/:id/editar" element={<EstudianteFormularioPagina />} />
          <Route path="/programas" element={<ProgramasPagina />} />
        </Route>

        <Route path="/inicio" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NoEncontradaPagina />} />
      </Route>
    </Routes>
  );
}
