// Los montos se suman en centavos enteros para evitar errores de coma flotante
// (por ejemplo, 0.1 + 0.2 !== 0.3).
function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function fromCents(cents) {
  return cents / 100;
}

module.exports = { toCents, fromCents };
