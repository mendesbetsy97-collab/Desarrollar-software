// Error con código HTTP. Los controladores lo lanzan y el middleware manejarErrores
// lo convierte en una respuesta JSON: { error, detalles? }.
export class ErrorHttp extends Error {
  constructor(estado, mensaje, detalles) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.estado = estado;
    this.detalles = detalles;
  }
}
