'use client';

import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);

      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        end = Math.min(4, totalPages - 1);
      }
      if (currentPage >= totalPages - 2) {
        start = Math.max(totalPages - 3, 2);
      }

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');

      pages.push(totalPages);
    }

    return pages;
  };

  const navStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '16px 0',
  };

  const btnBase = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '36px',
    height: '36px',
    padding: '0 8px',
    fontSize: '0.875rem',
    fontWeight: 500,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 'var(--radius-sm)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'var(--transition)',
  };

  const activeBtn = {
    ...btnBase,
    background: 'var(--accent)',
    color: '#ffffff',
    borderColor: 'var(--accent)',
    fontWeight: 600,
  };

  const disabledBtn = {
    ...btnBase,
    opacity: 0.4,
    cursor: 'not-allowed',
  };

  const ellipsisStyle = {
    ...btnBase,
    border: 'none',
    cursor: 'default',
    color: 'var(--text-muted)',
  };

  return (
    <nav style={navStyle} aria-label="Pagination">
      <button
        style={currentPage === 1 ? disabledBtn : btnBase}
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        onMouseEnter={(e) => {
          if (currentPage > 1) e.currentTarget.style.background = 'var(--bg-tertiary)';
        }}
        onMouseLeave={(e) => {
          if (currentPage > 1) e.currentTarget.style.background = 'transparent';
        }}
      >
        <FiChevronLeft size={16} />
      </button>

      {getPageNumbers().map((page, i) =>
        page === '...' ? (
          <span key={`ellipsis-${i}`} style={ellipsisStyle} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={page}
            style={page === currentPage ? activeBtn : btnBase}
            onClick={() => onPageChange(page)}
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
            onMouseEnter={(e) => {
              if (page !== currentPage) e.currentTarget.style.background = 'var(--bg-tertiary)';
            }}
            onMouseLeave={(e) => {
              if (page !== currentPage) e.currentTarget.style.background = 'transparent';
            }}
          >
            {page}
          </button>
        )
      )}

      <button
        style={currentPage === totalPages ? disabledBtn : btnBase}
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        onMouseEnter={(e) => {
          if (currentPage < totalPages) e.currentTarget.style.background = 'var(--bg-tertiary)';
        }}
        onMouseLeave={(e) => {
          if (currentPage < totalPages) e.currentTarget.style.background = 'transparent';
        }}
      >
        <FiChevronRight size={16} />
      </button>
    </nav>
  );
}
