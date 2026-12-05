// Vista de registro de un usuario nuevo (coordinador).
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext.jsx';
import { registrarUsuario } from '../services/autenticacionServicio.js';
import FormularioAcceso from '../components/FormularioAcceso.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Tarjeta from '../components/Tarjeta.jsx';

export default function RegistroPagina() {
  const { autenticado } = useSesion();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  if (autenticado) return <Navigate to="/" replace />;

  async function registrar(usuario, contrasena) {
    setOcupado(true);
    setError('');
    try {
      await registrarUsuario(usuario, contrasena);
      navegar('/login', { state: { mensaje: 'Registro exitoso. Ahora puedes iniciar sesión.' } });
    } catch (e) {
      setError(e.message);
      setOcupado(false);
    }
  }

  return (
    <div className="centrado">
      <Tarjeta titulo="Crear cuenta">
        <FormularioAcceso textoBoton="Registrarme" alEnviar={registrar} ocupado={ocupado} esRegistro />
        <Mensaje tipo="error">{error}</Mensaje>
        <p className="enlace-alterno">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </Tarjeta>
    </div>
  );
}
