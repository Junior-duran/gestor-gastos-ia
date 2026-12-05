// Categorías base del sistema. Los nombres coinciden con los que usa el clasificador
// de gastos para que sus resultados se puedan asociar directamente a estas filas.
// "icon" es el nombre de un ícono de lucide-react usado por el frontend.
const DEFAULT_CATEGORIES = [
  { name: 'Alimentación', icon: 'ShoppingBasket', color: '#16A34A' },
  { name: 'Transporte', icon: 'Car', color: '#2563EB' },
  { name: 'Vivienda', icon: 'House', color: '#9333EA' },
  { name: 'Servicios', icon: 'Zap', color: '#F59E0B' },
  { name: 'Salud', icon: 'HeartPulse', color: '#DC2626' },
  { name: 'Educación', icon: 'GraduationCap', color: '#0891B2' },
  { name: 'Entretenimiento', icon: 'Clapperboard', color: '#DB2777' },
  { name: 'Compras', icon: 'ShoppingBag', color: '#EA580C' },
  { name: 'Otros', icon: 'CircleEllipsis', color: '#64748B' },
];

module.exports = { DEFAULT_CATEGORIES };
