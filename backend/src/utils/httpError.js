/** Error con código HTTP para devolver respuestas controladas desde servicios/controladores. */
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }

  static badRequest(message, details) {
    return new HttpError(400, message, details);
  }

  static notFound(message = 'Recurso no encontrado') {
    return new HttpError(404, message);
  }
}
