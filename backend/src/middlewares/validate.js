import { HttpError } from '../utils/httpError.js';

/** Valida `req.body` con un esquema zod y lo reemplaza por el resultado parseado. */
export const validateBody = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return next(
      HttpError.badRequest(
        'Solicitud inválida',
        parsed.error.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message })),
      ),
    );
  }
  req.body = parsed.data;
  return next();
};
