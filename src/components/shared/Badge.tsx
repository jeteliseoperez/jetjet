interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'default' | 'premium' | 'bundle';
  size?: 'sm' | 'md';
}

export default function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  const variants = {
    success: 'bg-green-100 text-green-700',
    danger: 'bg-red-100 text-red-700',
    warning: 'bg-amber-100 text-amber-700',
    info: 'bg-sky-100 text-sky-700',
    default: 'bg-stone-100 text-stone-700',
    premium: 'bg-amber-100 text-amber-800',
    bundle: 'bg-orange-100 text-orange-700',
  };
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };
  return (
    <span className={`inline-flex items-center font-medium rounded-full font-display ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
