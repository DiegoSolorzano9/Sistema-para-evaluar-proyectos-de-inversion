/** Envuelve controladores async para delegar errores al middleware de Express. */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
