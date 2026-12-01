import { HttpError } from '../utils/httpError.js';

export const notFoundHandler = (req, _res, next) => next(HttpError.notFound(`Ruta no encontrada: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  const status = err instanceof HttpError ? err.status : err.type === 'entity.parse.failed' ? 400 : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: {
      mensaje: status >= 500 ? 'Error interno del servidor' : err.message,
      detalles: err.details,
    },
  });
};
