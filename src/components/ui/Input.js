'use client';

export default function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  className = '',
  suffix,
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

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    paddingRight: suffix ? '40px' : '14px',
    fontSize: '0.9375rem',
    color: 'var(--text-primary)',
    background: 'var(--bg-tertiary)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: error ? 'var(--danger)' : 'var(--border)',
    borderRadius: 'var(--radius-sm)',
    outline: 'none',
    transition: 'var(--transition)',
    opacity: disabled ? 0.5 : 1,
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
      <div style={{ position: 'relative', width: '100%' }}>
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          style={inputStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          {...rest}
        />
        {suffix && (
          <div
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            }}
          >
            {suffix}
          </div>
        )}
      </div>
      {error && (
        <span id={`${name}-error`} style={errorStyle} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
