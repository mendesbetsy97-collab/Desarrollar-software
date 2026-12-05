// Contenedor con fondo blanco y título, usado para agrupar el contenido de cada vista.
export default function Tarjeta({ titulo, acciones, children }) {
  return (
    <section className="tarjeta">
      {(titulo || acciones) && (
        <div className="barra">
          {titulo && <h2>{titulo}</h2>}
          {acciones}
        </div>
      )}
      {children}
    </section>
  );
}
