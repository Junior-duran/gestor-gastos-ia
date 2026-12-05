const jwt = require('jsonwebtoken');
const { HttpError } = require('./httpError');

const DEFAULT_EXPIRES_IN = '1d';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new HttpError(500, 'El servidor no tiene configurado JWT_SECRET');
  }
  return secret;
}

function signUserToken(userId) {
  return jwt.sign({ sub: userId }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN,
  });
}

function verifyUserToken(token) {
  const secret = getSecret();
  try {
    const payload = jwt.verify(token, secret);
    return payload.sub;
  } catch {
    throw new HttpError(401, 'Sesión inválida o expirada');
  }
}

module.exports = { signUserToken, verifyUserToken };
