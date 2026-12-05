const { HttpError } = require('../../utils/httpError');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const SIGNATURES = [
  { type: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/png', test: (b) => b.subarray(0, 4).toString('hex') === '89504e47' },
  {
    type: 'image/webp',
    test: (b) =>
      b.subarray(0, 4).toString('ascii') === 'RIFF' &&
      b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
];

class InvalidImageError extends HttpError {
  constructor(message) {
    super(400, message);
    this.name = 'InvalidImageError';
  }
}

// Acepta base64 puro o una data URL (data:image/png;base64,...) como la que genera el navegador.
function parseReceiptImage(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new InvalidImageError('La imagen del ticket es obligatoria.');
  }

  const base64 = input.replace(/^data:[^;]+;base64,/, '').replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new InvalidImageError('La imagen debe enviarse en base64.');
  }

  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new InvalidImageError('La imagen no puede superar 5 MB.');
  }

  const format = SIGNATURES.find((signature) => signature.test(buffer));
  if (!format) {
    throw new InvalidImageError('Formato no soportado. Usa JPG, PNG o WEBP.');
  }

  return { base64, type: format.type, bytes: buffer.length };
}

module.exports = { parseReceiptImage, InvalidImageError, MAX_IMAGE_BYTES };
