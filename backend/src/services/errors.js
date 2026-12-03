// Error de negocio con código HTTP, lo captura el middleware de errores.
class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

module.exports = { HttpError };
