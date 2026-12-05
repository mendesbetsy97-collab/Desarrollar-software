// Formulario de los datos de un estudiante. Sirve para registrar uno nuevo o editar uno existente.
import { useState } from 'react';
import Campo from './Campo.jsx';

export const ESTUDIANTE_VACIO = { nombres: '', documento: '', correo: '', fechaNacimiento: '', programa: '' };

export default function FormularioEstudiante({ inicial = ESTUDIANTE_VACIO, programas, textoBoton, ocupado, alEnviar, alCancelar }) {
  const [datos, setDatos] = useState(inicial);

  // Actualiza solo el campo que cambió.
  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos((anteriores) => ({ ...anteriores, [name]: value }));
  }

  function enviar(evento) {
    evento.preventDefault();
    alEnviar(datos);
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className="rejilla">
        <Campo etiqueta="Nombres y apellidos" name="nombres" value={datos.nombres} onChange={cambiar}
          maxLength={60} placeholder="ej: María Fernanda Gómez" />
        <Campo etiqueta="Número de documento" name="documento" value={datos.documento} onChange={cambiar}
          maxLength={10} inputMode="numeric" placeholder="solo números" />
        <Campo etiqueta="Correo electrónico" name="correo" type="email" value={datos.correo} onChange={cambiar}
          maxLength={80} placeholder="ej: maria@correo.com" />
        <Campo etiqueta="Fecha de nacimiento" name="fechaNacimiento" type="date" value={datos.fechaNacimiento} onChange={cambiar} />
        <Campo etiqueta="Programa académico" name="programa" value={datos.programa} onChange={cambiar}
          opciones={programas} textoVacio="-- Selecciona un programa --" />
      </div>
      <div className="acciones">
        <button type="submit" className="boton principal" disabled={ocupado}>
          {ocupado ? 'Guardando…' : textoBoton}
        </button>
        <button type="button" className="boton secundario" onClick={alCancelar}>Cancelar</button>
      </div>
    </form>
  );
}
