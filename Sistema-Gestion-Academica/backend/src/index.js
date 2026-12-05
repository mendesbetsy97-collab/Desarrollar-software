// Punto de entrada: crea la aplicación y la pone a escuchar en el puerto configurado.
import { crearApp } from './app.js';
import { entorno } from './config/entorno.js';

const app = crearApp({ rutaBaseDatos: entorno.rutaBaseDatos });

const servidor = app.listen(entorno.puerto, () => {
  console.log(`API del Sistema de Gestión Académica activa en http://localhost:${entorno.puerto}`);
  console.log(`Base de datos: ${entorno.rutaBaseDatos}`);
});

// Al presionar Ctrl + C, cierra el servidor y la base de datos de forma ordenada.
process.on('SIGINT', () => {
  servidor.close(() => {
    app.locals.db.close();
    process.exit(0);
  });
});
