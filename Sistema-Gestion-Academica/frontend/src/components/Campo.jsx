// Campo de formulario con su etiqueta. Acepta cualquier propiedad de <input> o, con "opciones", muestra un <select>.
export default function Campo({ etiqueta, opciones, textoVacio = '-- Selecciona --', ...propiedades }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      {opciones ? (
        <select {...propiedades}>
          <option value="">{textoVacio}</option>
          {opciones.map((opcion) => (
            <option key={opcion} value={opcion}>{opcion}</option>
          ))}
        </select>
      ) : (
        <input {...propiedades} />
      )}
    </label>
  );
}
