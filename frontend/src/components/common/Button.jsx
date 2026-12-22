import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-accent-primary text-white hover:bg-accent-primary-hover shadow-glow border border-accent-primary/50',
  secondary:
    'bg-bg-card text-text-primary border border-border-subtle hover:border-accent-primary/60 hover:bg-bg-elevated',
  cyan: 'bg-accent-secondary text-bg-primary font-semibold hover:bg-accent-secondary-hover shadow-glow-cyan',
  ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-card',
  danger: 'bg-red-500/15 text-red-300 border border-red-500/35 hover:bg-red-500/25',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
