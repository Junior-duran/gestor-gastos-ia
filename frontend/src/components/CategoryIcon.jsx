import {
  Car,
  CircleEllipsis,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  House,
  ShoppingBag,
  ShoppingBasket,
  Tag,
  Zap,
} from 'lucide-react';

// Coincide con el campo "icon" de las categorías base del backend.
const ICONS = {
  Car,
  CircleEllipsis,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  House,
  ShoppingBag,
  ShoppingBasket,
  Zap,
};

export default function CategoryIcon({ category, className = 'h-4 w-4' }) {
  const Icon = ICONS[category?.icon] || Tag;
  return (
    <span
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
      style={{ backgroundColor: `${category?.color || '#64748B'}26`, color: category?.color }}
    >
      <Icon className={className} aria-hidden="true" />
    </span>
  );
}
