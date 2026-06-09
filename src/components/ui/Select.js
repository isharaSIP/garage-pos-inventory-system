'use client';

export default function Select({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  required = false,
  disabled = false,
  className = '',
  ...rest
}) {
  const wrapperStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%',
  };

  const labelStyle = {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  };

  const selectStyle = {
    width: '100%',
    padding: '10px 14px',
    fontSize: '0.9375rem',
    color: value ? 'var(--text-primary)' : 'var(--text-muted)',
    background: 'var(--bg-tertiary)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: error ? 'var(--danger)' : 'var(--border)',
    borderRadius: 'var(--radius-sm)',
    outline: 'none',
    transition: 'var(--transition)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 14px center',
    paddingRight: '40px',
  };

  const errorStyle = {
    fontSize: '0.75rem',
    color: 'var(--danger)',
    marginTop: '2px',
  };

  const handleFocus = (e) => {
    e.currentTarget.style.borderColor = error ? 'var(--danger)' : 'var(--accent)';
    e.currentTarget.style.boxShadow = error
      ? '0 0 0 3px var(--danger-light)'
      : '0 0 0 3px var(--accent-light)';
  };

  const handleBlur = (e) => {
    e.currentTarget.style.borderColor = error ? 'var(--danger)' : 'var(--border)';
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <div style={wrapperStyle} className={className}>
      {label && (
        <label htmlFor={name} style={labelStyle}>
          {label}
          {required && (
            <span style={{ color: 'var(--danger)', marginLeft: '4px' }} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        style={selectStyle}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        {...rest}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} style={{ color: 'var(--text-primary)', background: 'var(--bg-tertiary)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span id={`${name}-error`} style={errorStyle} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
