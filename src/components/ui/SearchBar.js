'use client';

import { useEffect, useRef } from 'react';
import { FiSearch } from 'react-icons/fi';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onSearch,
}) {
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);

    if (onSearch) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSearch(val);
      }, 300);
    }
  };

  const wrapperStyle = {
    position: 'relative',
    width: '100%',
    maxWidth: '400px',
  };

  const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
    display: 'flex',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px 10px 42px',
    fontSize: '0.9375rem',
    color: 'var(--text-primary)',
    background: 'var(--bg-tertiary)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 'var(--radius-sm)',
    outline: 'none',
    transition: 'var(--transition)',
  };

  return (
    <div style={wrapperStyle}>
      <span style={iconStyle} aria-hidden="true">
        <FiSearch size={16} />
      </span>
      <input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        style={inputStyle}
        aria-label={placeholder}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent)';
          e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-light)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      />
    </div>
  );
}
