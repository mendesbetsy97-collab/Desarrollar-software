// Muestra un mensaje de éxito o de error. Si no hay texto, no muestra nada.
export default function Mensaje({ tipo = 'ok', children }) {
  if (!children) return null;
  return (
    <p className={`mensaje mensaje-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
