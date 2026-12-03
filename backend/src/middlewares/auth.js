const authService = require('../services/authService');
const { HttpError } = require('../services/errors');

// Protege las rutas: exige el header "Authorization: Bearer <token>".
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  const user = token ? authService.getSession(token) : null;
  if (!user) {
    throw new HttpError('Sesión no válida. Vuelve a iniciar sesión.', 401);
  }

  req.token = token;
  req.user = user;
  next();
}

module.exports = { requireAuth };
