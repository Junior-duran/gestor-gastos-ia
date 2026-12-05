const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72; // límite de bcrypt
const MAX_NAME_LENGTH = 100;

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function result(errors, value) {
  return Object.keys(errors).length > 0 ? { errors, value: null } : { errors: null, value };
}

function validateRegister(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name) {
    errors.name = 'El nombre es obligatorio';
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `El nombre no puede superar ${MAX_NAME_LENGTH} caracteres`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Ingresa un correo válido';
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`;
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `La contraseña no puede superar ${MAX_PASSWORD_LENGTH} caracteres`;
  }

  return result(errors, { name, email, password });
}

function validateLogin(body = {}) {
  const errors = {};
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'El correo es obligatorio';
  }
  if (!password) {
    errors.password = 'La contraseña es obligatoria';
  }

  return result(errors, { email, password });
}

module.exports = { validateRegister, validateLogin };
