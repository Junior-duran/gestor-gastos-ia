const bcrypt = require('bcryptjs');
const { getPrisma } = require('../utils/db');
const { HttpError } = require('../utils/httpError');
const { signUserToken } = require('../utils/jwt');
const { validateRegister, validateLogin } = require('../validators/authValidator');

const BCRYPT_ROUNDS = 10;
const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos';

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

async function register(req, res) {
  const { errors, value } = validateRegister(req.body);
  if (errors) {
    throw new HttpError(400, 'Datos de registro inválidos', errors);
  }

  const prisma = getPrisma(req);
  const existing = await prisma.user.findUnique({ where: { email: value.email } });
  if (existing) {
    throw new HttpError(409, 'Ya existe una cuenta con ese correo');
  }

  const passwordHash = await bcrypt.hash(value.password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: { name: value.name, email: value.email, passwordHash },
  });

  res.status(201).json({ token: signUserToken(user.id), user: toPublicUser(user) });
}

async function login(req, res) {
  const { errors, value } = validateLogin(req.body);
  if (errors) {
    throw new HttpError(400, 'Datos de inicio de sesión inválidos', errors);
  }

  const user = await getPrisma(req).user.findUnique({ where: { email: value.email } });
  const passwordMatches = user ? await bcrypt.compare(value.password, user.passwordHash) : false;
  if (!passwordMatches) {
    throw new HttpError(401, INVALID_CREDENTIALS);
  }

  res.status(200).json({ token: signUserToken(user.id), user: toPublicUser(user) });
}

async function me(req, res) {
  const user = await getPrisma(req).user.findUnique({ where: { id: req.userId } });
  if (!user) {
    throw new HttpError(404, 'El usuario de la sesión ya no existe');
  }

  res.status(200).json({ user: toPublicUser(user) });
}

module.exports = { register, login, me };
