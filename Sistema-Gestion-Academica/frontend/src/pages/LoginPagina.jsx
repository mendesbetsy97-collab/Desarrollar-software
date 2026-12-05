// Vista de inicio de sesión.
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext.jsx';
import FormularioAcceso from '../components/FormularioAcceso.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Tarjeta from '../components/Tarjeta.jsx';

export default function LoginPagina() {
  const { autenticado, entrar, avisoExpiracion } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  if (autenticado) return <Navigate to="/" replace />;

  async function iniciar(usuario, contrasena) {
    setOcupado(true);
    setError('');
    try {
      await entrar(usuario, contrasena);
      navegar(ubicacion.state?.desde ?? '/', { replace: true });
    } catch (e) {
      setError(e.message);
      setOcupado(false);
    }
  }

  return (
    <div className="centrado">
      <Tarjeta titulo="Iniciar sesión">
        <Mensaje tipo="ok">{ubicacion.state?.mensaje}</Mensaje>
        <Mensaje tipo="error">{avisoExpiracion}</Mensaje>
        <FormularioAcceso textoBoton="Iniciar sesión" alEnviar={iniciar} ocupado={ocupado} />
        <Mensaje tipo="error">{error}</Mensaje>
        <p className="enlace-alterno">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
      </Tarjeta>
    </div>
  );
}
