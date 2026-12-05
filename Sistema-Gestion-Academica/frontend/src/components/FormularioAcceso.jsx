// Formulario de usuario y contraseña. Lo usan las vistas de inicio de sesión y de registro.
import { useState } from 'react';
import Campo from './Campo.jsx';

export default function FormularioAcceso({ textoBoton, alEnviar, ocupado, esRegistro = false }) {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');

  function enviar(evento) {
    evento.preventDefault();
    alEnviar(usuario.trim(), contrasena);
  }

  return (
    <form className="formulario-acceso" onSubmit={enviar} noValidate>
      <Campo
        etiqueta="Usuario"
        name="usuario"
        value={usuario}
        onChange={(e) => setUsuario(e.target.value)}
        maxLength={20}
        autoComplete="username"
        placeholder="ej: betsy_mendez"
        autoFocus
      />
      <Campo
        etiqueta="Contraseña"
        name="contrasena"
        type="password"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        maxLength={64}
        autoComplete={esRegistro ? 'new-password' : 'current-password'}
      />
      {esRegistro && (
        <p className="ayuda">De 4 a 20 caracteres para el usuario. La contraseña debe tener mínimo 8 caracteres, con letras y números.</p>
      )}
      <button type="submit" className="boton principal" disabled={ocupado}>
        {ocupado ? 'Procesando…' : textoBoton}
      </button>
    </form>
  );
}
