const BADGE_VARIANTS = {
  default: 'border-border-subtle bg-bg-elevated text-text-secondary',
  violet: 'border-accent-primary/35 bg-accent-primary/15 text-violet-300',
  cyan: 'border-accent-secondary/35 bg-accent-secondary/15 text-cyan-300',
  success: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  warning: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  danger: 'border-red-500/35 bg-red-500/15 text-red-300',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default
      } ${className}`}
    >
      {children}
    </span>
  );
}
