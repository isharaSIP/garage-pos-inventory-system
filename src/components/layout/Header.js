'use client';

import { useState, useEffect } from 'react';
import { FiMenu } from 'react-icons/fi';

export default function Header({ title, subtitle }) {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }) +
          '  •  ' +
          now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header
      className="header"
      style={{
        background: 'rgba(248, 250, 252, 0.75)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
        boxShadow: '0 4px 20px -10px rgba(15, 23, 42, 0.05)',
        zIndex: 100,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {/* Mobile menu trigger — actual toggle is in Sidebar, this is a visual hint */}
        <button
          aria-label="Toggle navigation menu"
          className="header-menu-btn"
          style={{
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          <FiMenu size={20} />
        </button>

        <div>
          <h1
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1.3,
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                fontSize: '0.8125rem',
                color: 'var(--text-muted)',
                marginTop: '2px',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {currentTime && (
        <time
          style={{
            fontSize: '0.8125rem',
            color: 'var(--text-secondary)',
            whiteSpace: 'nowrap',
          }}
          aria-label="Current date and time"
        >
          {currentTime}
        </time>
      )}

      <style>{`
        @media (max-width: 768px) {
          .header-menu-btn {
            display: flex !important;
          }
        }
      `}</style>
    </header>
  );
}
