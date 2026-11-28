// Capa de rutas: asocia cada URL y método con su controlador.
// Convierte los errores en respuestas HTTP. No contiene reglas de negocio.
import { responder, exigirMetodo } from './http.js';
import * as autenticacion from './controladores/autenticacion.js';
import * as programas from './controladores/programas.js';
import * as estudiantes from './controladores/estudiantes.js';
import { DocumentoDuplicadoError } from './estudiantes.js';

const MSG_ID = 'El identificador debe ser un número entero.';

// Devuelve el manejador HTTP que despacha cada petición a su controlador.
export function crearManejador(repos) {
  return async function manejar(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const ruta = url.pathname;
    const partes = ruta.split('/').filter(Boolean); // por ejemplo ['api', 'programas', '3']

    try {
      if (ruta === '/api/registro') {
        if (!exigirMetodo(req, res, 'POST')) return;
        return await autenticacion.registrar(req, res, repos.usuarios);
      }
      if (ruta === '/api/login') {
        if (!exigirMetodo(req, res, 'POST')) return;
        return await autenticacion.iniciarSesion(req, res, repos.usuarios);
      }

      if (ruta === '/api/programas') {
        if (!exigirMetodo(req, res, 'GET')) return;
        return programas.listar(res, repos.programas);
      }
      if (partes.length === 3 && partes[0] === 'api' && partes[1] === 'programas') {
        if (!/^\d+$/.test(partes[2])) return responder(res, 400, { error: MSG_ID });
        const id = Number(partes[2]);
        if (req.method === 'GET') return programas.obtener(res, repos.programas, id);
        if (req.method === 'PUT') return await programas.actualizar(req, res, repos.programas, id);
        if (req.method === 'DELETE') return programas.eliminar(res, repos.programas, id);
        return responder(res, 405, { error: 'Método no permitido. Use GET, PUT o DELETE.' });
      }

      if (ruta === '/api/estudiantes') {
        if (req.method === 'GET') return estudiantes.listar(res, repos.estudiantes, url.searchParams.get('buscar') ?? '');
        if (req.method === 'POST') return await estudiantes.crear(req, res, repos.estudiantes, repos.programas);
        return responder(res, 405, { error: 'Método no permitido. Use GET o POST.' });
      }
      if (partes.length === 3 && partes[0] === 'api' && partes[1] === 'estudiantes') {
        if (!/^\d+$/.test(partes[2])) return responder(res, 400, { error: MSG_ID });
        const id = Number(partes[2]);
        if (req.method === 'GET') return estudiantes.obtener(res, repos.estudiantes, id);
        if (req.method === 'PUT') return await estudiantes.actualizar(req, res, repos.estudiantes, repos.programas, id);
        if (req.method === 'DELETE') return estudiantes.eliminar(res, repos.estudiantes, id);
        return responder(res, 405, { error: 'Método no permitido. Use GET, PUT o DELETE.' });
      }

      return responder(res, 404, { error: 'Ruta no encontrada.' });
    } catch (error) {
      if (error instanceof DocumentoDuplicadoError) {
        return responder(res, 409, { error: 'Ya existe un estudiante registrado con este documento.' });
      }
      if (error.message === 'JSON_INVALIDO') {
        return responder(res, 400, { error: 'El cuerpo de la petición debe ser JSON válido.' });
      }
      if (error.message === 'CUERPO_GRANDE') {
        return responder(res, 413, { error: 'El cuerpo de la petición es demasiado grande.' });
      }
      console.error(error);
      return responder(res, 500, { error: 'Error interno del servidor.' });
    }
  };
}
