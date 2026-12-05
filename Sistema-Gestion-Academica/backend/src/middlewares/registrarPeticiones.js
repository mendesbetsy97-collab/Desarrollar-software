// Middleware que muestra en consola cada petición: método, ruta, código de respuesta y tiempo.
// Ejemplo: POST /api/login 200 - 12 ms
export function registrarPeticiones(req, res, next) {
  const inicio = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - inicio} ms`);
  });
  next();
}
