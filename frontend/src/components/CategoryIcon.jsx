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

const SIZES = {
  sm: { box: 'h-6 w-6 rounded-full', icon: 'h-3.5 w-3.5' },
  md: { box: 'h-8 w-8 rounded-lg', icon: 'h-4 w-4' },
};

export default function CategoryIcon({ category, size = 'md' }) {
  const Icon = ICONS[category?.icon] || Tag;
  const { box, icon } = SIZES[size] || SIZES.md;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${box}`}
      style={{ backgroundColor: `${category?.color || '#64748B'}26`, color: category?.color }}
    >
      <Icon className={icon} aria-hidden="true" />
    </span>
  );
}
