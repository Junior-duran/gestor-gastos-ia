const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Intenta de nuevo.';

// El backend responde los errores como { error: { message, details } }.
export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
  const message = error?.response?.data?.error?.message;
  if (message) return message;
  if (error?.request && !error?.response) return 'No se pudo conectar con el servidor.';
  return fallback;
}

export function getFieldErrors(error) {
  return error?.response?.data?.error?.details || {};
}
