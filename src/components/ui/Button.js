'use client';

const variantStyles = {
  primary: {
    background: 'var(--accent)',
    color: '#ffffff',
    border: 'none',
    hoverBackground: 'var(--accent-hover)',
  },
  secondary: {
    background: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    hoverBackground: 'var(--bg-tertiary)',
  },
  danger: {
    background: 'var(--danger)',
    color: '#ffffff',
    border: 'none',
    hoverBackground: '#dc2626',
  },
  success: {
    background: 'var(--success)',
    color: '#ffffff',
    border: 'none',
    hoverBackground: '#16a34a',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
    hoverBackground: 'var(--bg-tertiary)',
  },
};

const sizeStyles = {
  sm: {
    padding: '6px 12px',
    fontSize: '0.8125rem',
    borderRadius: 'var(--radius-sm)',
  },
  md: {
    padding: '10px 20px',
    fontSize: '0.875rem',
    borderRadius: 'var(--radius)',
  },
  lg: {
    padding: '14px 28px',
    fontSize: '1rem',
    borderRadius: 'var(--radius)',
  },
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  loading = false,
  ...rest
}) {
  const vStyle = variantStyles[variant] || variantStyles.primary;
  const sStyle = sizeStyles[size] || sizeStyles.md;

  const { style: parentStyle, ...cleanRest } = rest;

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'var(--transition)',
    outline: 'none',
    whiteSpace: 'nowrap',
    background: vStyle.background,
    color: vStyle.color,
    border: vStyle.border,
    ...sStyle,
    ...parentStyle,
  };

  const handleMouseEnter = (e) => {
    if (!disabled && !loading) {
      e.currentTarget.style.background = vStyle.hoverBackground;
      e.currentTarget.style.transform = 'translateY(-1px)';
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled && !loading) {
      e.currentTarget.style.background = vStyle.background;
      e.currentTarget.style.transform = 'translateY(0)';
    }
  };

  return (
    <button
      type={type}
      style={baseStyle}
      onClick={!disabled && !loading ? onClick : undefined}
      disabled={disabled || loading}
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      {...cleanRest}
    >
      {loading && (
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: size === 'sm' ? '12px' : '16px',
            height: size === 'sm' ? '12px' : '16px',
            border: '2px solid rgba(255,255,255,0.3)',
            borderTopColor: '#ffffff',
            borderRadius: '50%',
            animation: 'btnSpin 0.6s linear infinite',
          }}
        />
      )}
      {children}
      <style>{`
        @keyframes btnSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
}
