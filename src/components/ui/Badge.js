const variantMap = {
  success: {
    background: 'var(--success-light)',
    color: 'var(--success)',
  },
  warning: {
    background: 'var(--warning-light)',
    color: 'var(--warning)',
  },
  danger: {
    background: 'var(--danger-light)',
    color: 'var(--danger)',
  },
  info: {
    background: 'var(--info-light)',
    color: 'var(--info)',
  },
  default: {
    background: 'var(--bg-tertiary)',
    color: 'var(--text-secondary)',
  },
};

export default function Badge({ children, variant = 'default' }) {
  const colors = variantMap[variant] || variantMap.default;

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 10px',
    fontSize: '0.75rem',
    fontWeight: 600,
    lineHeight: 1.4,
    borderRadius: '999px',
    whiteSpace: 'nowrap',
    ...colors,
  };

  return <span style={badgeStyle}>{children}</span>;
}
