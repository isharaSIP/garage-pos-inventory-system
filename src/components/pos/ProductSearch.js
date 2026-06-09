'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { FiSearch, FiPlus, FiPackage } from 'react-icons/fi';

export default function ProductSearch({ onAddToCart }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const timerRef = useRef(null);
  const wrapperRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const searchParts = useCallback(async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/parts?search=${encodeURIComponent(searchTerm)}`);
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setResults(data.parts || data || []);
      setShowDropdown(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => searchParts(val), 300);
  };

  const handleSelect = (part) => {
    onAddToCart(part);
    setQuery('');
    setResults([]);
    setShowDropdown(false);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(amount || 0);

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      {/* Search input */}
      <div style={{ position: 'relative' }}>
        <span
          style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
            display: 'flex',
          }}
          aria-hidden="true"
        >
          <FiSearch size={18} />
        </span>
        <input
          type="search"
          value={query}
          onChange={handleInputChange}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Search parts by name or number..."
          aria-label="Search parts"
          aria-expanded={showDropdown}
          role="combobox"
          aria-autocomplete="list"
          style={{
            width: '100%',
            padding: '14px 14px 14px 46px',
            fontSize: '1rem',
            color: 'var(--text-primary)',
            background: 'var(--bg-tertiary)',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'var(--border)',
            borderRadius: 'var(--radius)',
            outline: 'none',
            transition: 'var(--transition)',
          }}
          onFocusCapture={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent)';
            e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-light)';
          }}
          onBlurCapture={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
        {loading && (
          <span
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '18px',
              height: '18px',
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)',
              borderRadius: '50%',
              animation: 'prodSearchSpin 0.6s linear infinite',
            }}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Results dropdown */}
      {showDropdown && results.length > 0 && (
        <ul
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            maxHeight: '320px',
            overflowY: 'auto',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-lg)',
            listStyle: 'none',
            zIndex: 50,
          }}
        >
          {results.map((part, index) => (
            <li
              key={part._id || part.id || index}
              role="option"
              aria-selected={false}
              onClick={() => handleSelect(part)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSelect(part);
              }}
              tabIndex={0}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 16px',
                cursor: 'pointer',
                borderBottom: index < results.length - 1 ? '1px solid var(--border)' : 'none',
                transition: 'var(--transition)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-tertiary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  flexShrink: 0,
                }}
              >
                <FiPackage size={18} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.9375rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {part.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {part.partNumber}
                  <span style={{ margin: '0 6px' }}>•</span>
                  Stock: <span style={{
                    color: (part.stockQuantity ?? part.stock ?? part.currentStock ?? 0) > 0 ? 'var(--success)' : 'var(--danger)',
                    fontWeight: 600,
                  }}>
                    {part.stockQuantity ?? part.stock ?? part.currentStock ?? 0}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {formatCurrency(part.price ?? part.sellingPrice)}
                </span>
                <button
                  aria-label={`Add ${part.name} to cart`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    background: 'var(--accent)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(part);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--accent-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--accent)';
                  }}
                >
                  <FiPlus size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showDropdown && !loading && query.trim() && results.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            padding: '24px 16px',
            textAlign: 'center',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-lg)',
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            zIndex: 50,
          }}
        >
          No parts found for &quot;{query}&quot;
        </div>
      )}

      <style>{`
        @keyframes prodSearchSpin {
          to { transform: translateY(-50%) rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
