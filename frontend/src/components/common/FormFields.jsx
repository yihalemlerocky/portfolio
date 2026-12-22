import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, hint, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wider text-text-secondary">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full rounded-xl border bg-bg-primary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition focus:outline-none focus:ring-2 focus:ring-accent-primary/50 ${
          error ? 'border-red-500/60 focus:border-red-500' : 'border-border-subtle focus:border-accent-primary'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, rows = 4, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wider text-text-secondary">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`w-full rounded-xl border bg-bg-primary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition focus:outline-none focus:ring-2 focus:ring-accent-primary/50 ${
          error ? 'border-red-500/60 focus:border-red-500' : 'border-border-subtle focus:border-accent-primary'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, id, children, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wider text-text-secondary">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        className={`w-full rounded-xl border bg-bg-primary px-4 py-2.5 text-sm text-text-primary transition focus:outline-none focus:ring-2 focus:ring-accent-primary/50 ${
          error ? 'border-red-500/60' : 'border-border-subtle focus:border-accent-primary'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});
