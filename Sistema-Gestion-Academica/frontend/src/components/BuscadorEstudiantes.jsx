// Caja de búsqueda de estudiantes por nombre o documento.
export default function BuscadorEstudiantes({ valor, alCambiar }) {
  return (
    <input
      type="search"
      className="buscador"
      aria-label="Buscar estudiantes"
      placeholder="Buscar por nombre o documento"
      value={valor}
      onChange={(e) => alCambiar(e.target.value)}
    />
  );
}
