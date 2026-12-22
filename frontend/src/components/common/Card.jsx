export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card ${
        hover
          ? 'transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-primary/50 hover:shadow-glow'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
