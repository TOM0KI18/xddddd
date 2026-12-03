import { ApiError } from '../services/errors.js';

// Envuelve controladores async para que los errores lleguen al errorHandler.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// Respuesta para rutas inexistentes (incluye cualquier método no definido).
export function notFound(req, res) {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Convierte cualquier error en una respuesta JSON consistente.
export function errorHandler(error, req, res, next) {
  const status = error instanceof ApiError ? error.status : 500;
  const message = status === 500 ? 'Error interno del servidor' : error.message;

  if (status === 500) console.error(error);
  res.status(status).json({ message });
}
