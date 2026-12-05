import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import { Alert, Button, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../services/apiError';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const EMPTY_FORM = { name: '', email: '', password: '', confirmPassword: '' };

export function validateRegisterForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'El nombre es obligatorio';
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Ingresa un correo válido';
  if (form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`;
  }
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden';
  }
  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    const formErrors = validateRegisterForm(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setErrors(getFieldErrors(requestError));
      setServerError(getErrorMessage(requestError));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Crear cuenta"
      subtitle="Empieza a registrar tus gastos en minutos."
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field
          label="Nombre"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={updateField}
          error={errors.name}
        />
        <Field
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={updateField}
          error={errors.email}
        />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={updateField}
          error={errors.password}
        />
        <Field
          label="Confirmar contraseña"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={updateField}
          error={errors.confirmPassword}
        />
        <Alert>{serverError}</Alert>
        <Button type="submit" loading={submitting} className="w-full">
          Crear cuenta
        </Button>
      </form>
    </AuthLayout>
  );
}
