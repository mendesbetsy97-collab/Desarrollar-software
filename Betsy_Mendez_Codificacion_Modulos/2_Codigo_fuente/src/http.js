// Utilidades HTTP compartidas por rutas y controladores.
const LIMITE_CUERPO = 100 * 1024; // máximo 100 KB por petición

// Envía una respuesta en formato JSON con el código HTTP indicado.
export function responder(res, codigo, cuerpo) {
  if (res.writableEnded || res.destroyed) return;
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(cuerpo));
}

// Lee el cuerpo y lo convierte en objeto. Rechaza si no es JSON o si es demasiado grande.
export function leerCuerpo(req) {
  return new Promise((resolver, rechazar) => {
    let datos = '';
    req.on('data', (trozo) => {
      datos += trozo;
      if (datos.length > LIMITE_CUERPO) {
        rechazar(new Error('CUERPO_GRANDE'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolver(datos ? JSON.parse(datos) : {});
      } catch {
        rechazar(new Error('JSON_INVALIDO'));
      }
    });
    req.on('error', rechazar);
  });
}

// Si el método no coincide con el esperado, responde 405 y devuelve false.
export function exigirMetodo(req, res, metodo) {
  if (req.method === metodo) return true;
  responder(res, 405, { error: `Método no permitido. Use ${metodo}.` });
  return false;
}
