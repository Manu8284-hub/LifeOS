import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  type = 'button',
  onClick,
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-8',
    md: 'text-sm px-4 py-2.5 gap-2 h-10',
    lg: 'text-base px-5 py-3 gap-2.5 h-12',
    icon: 'p-2.5 h-10 w-10 justify-center',
  };

  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-primary-hover shadow-glow hover:shadow-[0_0_30px_-4px_rgba(124,108,255,0.4)] border border-primary/40',
    secondary: 'bg-secondary text-slate-950 font-semibold hover:bg-secondary-hover shadow-glow-teal border border-secondary/30',
    outline: 'border border-border bg-surface text-text hover:bg-surface-elevated hover:border-border-strong',
    ghost: 'text-muted hover:text-text hover:bg-surface',
    danger: 'bg-danger text-white hover:bg-red-500 shadow-sm border border-danger/40',
    subtle: 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="h-4 w-4 shrink-0" />}
          {children}
        </>
      )}
    </button>
  );
}
