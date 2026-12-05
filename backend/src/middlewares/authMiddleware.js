const { HttpError } = require('../utils/httpError');
const { verifyUserToken } = require('../utils/jwt');

// Exige un header "Authorization: Bearer <token>" y deja el id del usuario en req.userId.
function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    next(new HttpError(401, 'Debes iniciar sesión'));
    return;
  }

  try {
    req.userId = verifyUserToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth };
