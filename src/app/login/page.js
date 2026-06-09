'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { GiAutoRepair } from 'react-icons/gi';
import { FiMail, FiLock, FiInfo, FiEye, FiEyeOff, FiZap, FiDatabase, FiTrendingUp } from 'react-icons/fi';

// Local Custom Input with beautiful, elegant styling, prefix icon, and focus ring
function CustomInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  icon: Icon,
  suffix,
  ...rest
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      {label && (
        <label 
          htmlFor={name} 
          style={{ 
            fontSize: '0.75rem', 
            fontWeight: 700, 
            color: error ? 'var(--danger)' : (focused ? 'var(--accent)' : 'var(--text-secondary)'), 
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            transition: 'color 0.25s ease',
          }}
        >
          {label}
          {required && (
            <span style={{ color: 'var(--danger)', marginLeft: '4px' }} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div 
        style={{ 
          position: 'relative', 
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          background: 'var(--bg-secondary)',
          border: `1px solid ${error ? 'var(--danger)' : (focused ? 'var(--accent)' : 'var(--border)')}`,
          borderRadius: '12px',
          boxShadow: error 
            ? '0 0 0 3px var(--danger-light)' 
            : (focused ? '0 0 0 4px var(--accent-glow), 0 4px 12px rgba(79, 70, 229, 0.05)' : 'var(--shadow-sm)'),
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          padding: '0 16px',
        }}
      >
        {Icon && (
          <Icon 
            size={18} 
            style={{ 
              color: error ? 'var(--danger)' : (focused ? 'var(--accent)' : 'var(--text-muted)'),
              marginRight: '12px',
              transition: 'color 0.25s ease',
              flexShrink: 0,
            }} 
          />
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: '100%',
            padding: '14px 0',
            paddingRight: suffix ? '36px' : '0',
            fontSize: '0.9375rem',
            color: 'var(--text-primary)',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            opacity: disabled ? 0.5 : 1,
          }}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          {...rest}
        />
        {suffix && (
          <div
            style={{
              position: 'absolute',
              right: '16px',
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
        <span id={`${name}-error`} style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: '2px' }} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'Invalid email or password');
    }
  };

  const features = [
    { icon: FiZap, text: 'Instant POS Checkout & Billing' },
    { icon: FiDatabase, text: 'Real-time Stock & Inventory Alerts' },
    { icon: FiTrendingUp, text: 'Detailed Analytics & Daily Reports' }
  ];

  if (loading) return null;

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Left Pane - Visual Hero Image Side (Hidden on mobile) */}
      <div
        className="login-hero-pane"
        style={{
          flex: '1.2',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px',
          color: '#ffffff',
          overflow: 'hidden',
          animation: 'heroPaneSlideIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Animated Background Image Wrapper */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'url(/images/luxury_garage_bg.png) no-repeat center center',
            backgroundSize: 'cover',
            animation: 'slowPan 25s infinite alternate ease-in-out',
            zIndex: 0,
          }}
        />

        {/* Overlay to dim the image and add a subtle colored ambient glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 27, 75, 0.8) 50%, rgba(79, 70, 229, 0.45) 100%)',
            zIndex: 1,
          }}
        />

        {/* Ambient light glow effect */}
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            left: '-10%',
            width: '50%',
            height: '50%',
            background: 'radial-gradient(circle, rgba(79, 70, 229, 0.35) 0%, transparent 70%)',
            zIndex: 2,
            filter: 'blur(100px)',
            pointerEvents: 'none',
          }}
        />

        {/* Logo and Brand Title (Top Left) */}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            }}
          >
            <GiAutoRepair size={24} />
          </div>
          <div>
            <span
              style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: '#ffffff',
              }}
            >
              Eranga Motors
            </span>
          </div>
        </div>

        {/* Center / Bottom System Intro & Pillars */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '540px', margin: 'auto 0' }}>
          <h2
            style={{
              fontSize: '2.75rem',
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: '16px',
              letterSpacing: '-0.03em',
              background: 'linear-gradient(to right, #ffffff, #c7d2fe)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
            }}
          >
            Automotive Service & Spare Parts Management
          </h2>
          <p
            style={{
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: 'rgba(226, 232, 240, 0.9)',
              fontWeight: 400,
              marginBottom: '32px',
            }}
          >
            A modern, fully integrated Point of Sale and Inventory Management System designed to accelerate operation speeds and optimize inventory levels.
          </p>

          {/* Feature highlights grid */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '20px 24px',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}>
            {features.map((feat, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(79, 70, 229, 0.25)',
                  color: '#a5b4fc',
                  border: '1px solid rgba(165, 180, 252, 0.2)',
                }}>
                  <feat.icon size={16} />
                </div>
                <span style={{ fontSize: '0.9375rem', fontWeight: 500, color: 'rgba(255, 255, 255, 0.9)' }}>
                  {feat.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info (Bottom) */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            fontSize: '0.8rem',
            color: 'rgba(255, 255, 255, 0.5)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '20px',
          }}
        >
          <span>© 2026 Eranga Motors. All Rights Reserved.</span>
          <span>v2.4.0</span>
        </div>
      </div>

      {/* Right Pane - Form Side */}
      <div
        style={{
          flex: '1',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          background: 'var(--bg-primary)',
          backgroundImage: 'radial-gradient(rgba(99, 102, 241, 0.08) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          position: 'relative',
          overflowY: 'auto',
        }}
      >
        {/* Ambient decorative glowing orbs */}
        <div style={{
          position: 'absolute',
          top: '15%',
          right: '10%',
          width: '350px',
          height: '350px',
          background: 'radial-gradient(circle, rgba(79, 70, 229, 0.12) 0%, transparent 70%)',
          filter: 'blur(80px)',
          zIndex: 1,
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          left: '5%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
          filter: 'blur(70px)',
          zIndex: 1,
          pointerEvents: 'none',
        }} />

        {/* Mobile-only Header */}
        <div
          className="login-mobile-header"
          style={{
            display: 'none',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: '32px',
            zIndex: 10,
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--accent) 0%, #8b5cf6 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              marginBottom: '16px',
              boxShadow: '0 8px 24px rgba(79, 70, 229, 0.2)',
            }}
          >
            <GiAutoRepair size={32} />
          </div>
          <h1
            style={{
              fontSize: '2rem',
              fontWeight: 800,
              color: 'var(--text-primary)',
              letterSpacing: '-0.03em',
              marginBottom: '4px',
            }}
          >
            Eranga Motors
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Spare Parts Inventory & Point of Sale System
          </p>
        </div>

        {/* Elegant Glassmorphic Login Card */}
        <div
          style={{
            width: '100%',
            maxWidth: '440px',
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.02)',
            overflow: 'hidden',
            animation: 'loginCardFadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 10,
            position: 'relative',
          }}
        >
          {/* Card top decorative accent bar */}
          <div style={{
            height: '4px',
            background: 'linear-gradient(90deg, var(--accent) 0%, #8b5cf6 100%)',
            width: '100%',
          }} />

          <div
            style={{
              padding: '40px 40px 20px',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--accent)',
                background: 'var(--accent-light)',
                padding: '4px 10px',
                borderRadius: '20px',
              }}>
                Secure Portal
              </span>
            </div>
            <h2
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                marginBottom: '6px',
              }}
            >
              Welcome Back
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Enter your credentials to access the POS dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '20px 40px 40px' }}>
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: 'var(--danger-light)',
                  color: 'var(--danger)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  marginBottom: '24px',
                  border: '1px solid rgba(239, 68, 68, 0.15)',
                  animation: 'loginCardFadeIn 0.3s ease',
                }}
                role="alert"
              >
                <FiInfo size={18} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <CustomInput
                label="Email Address"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. admin@garage.com"
                required
                icon={FiMail}
              />
            </div>

            <div style={{ marginBottom: '28px' }}>
              <CustomInput
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                icon={FiLock}
                suffix={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      outline: 'none',
                      transition: 'color var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                }
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '14px 20px',
                fontSize: '0.9375rem',
                fontWeight: 700,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--accent) 0%, #6366f1 100%)',
                color: '#ffffff',
                border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                outline: 'none',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(79, 70, 229, 0.45)';
                  e.currentTarget.style.background = 'linear-gradient(135deg, var(--accent-hover) 0%, #4f46e5 100%)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 14px rgba(79, 70, 229, 0.35)';
                  e.currentTarget.style.background = 'linear-gradient(135deg, var(--accent) 0%, #6366f1 100%)';
                }
              }}
            >
              {isSubmitting ? (
                <>
                  <span
                    style={{
                      display: 'inline-block',
                      width: '18px',
                      height: '18px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#ffffff',
                      borderRadius: '50%',
                      animation: 'btnSpin 0.6s linear infinite',
                    }}
                  />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes loginCardFadeIn {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes heroPaneSlideIn {
          from {
            opacity: 0;
            transform: translateX(-40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slowPan {
          0% {
            transform: scale(1.0);
          }
          100% {
            transform: scale(1.08);
          }
        }
        @keyframes btnSpin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 992px) {
          .login-hero-pane {
            display: none !important;
          }
          .login-mobile-header {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}

