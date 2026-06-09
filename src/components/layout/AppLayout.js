'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { FiAlertOctagon } from 'react-icons/fi';

export default function AppLayout({
  children,
  title = 'Garage POS',
  subtitle = '',
  adminOnly = false,
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          width: '100vw',
          background: 'var(--bg-primary)',
          color: 'var(--text-primary)',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            border: '3px solid var(--border)',
            borderTopColor: 'var(--accent)',
            borderRadius: '50%',
            animation: 'appLayoutSpin 1s linear infinite',
          }}
          aria-hidden="true"
        />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', fontWeight: 500 }}>
          Loading Garage POS...
        </p>
        <style>{`
          @keyframes appLayoutSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return null; // Prevents flashing content before redirect
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Header title={title} subtitle={subtitle} />
          <main
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '80px 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'var(--danger-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--danger)',
                marginBottom: '20px',
              }}
            >
              <FiAlertOctagon size={32} />
            </div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontSize: '1.5rem', fontWeight: 700 }}>
              Access Denied
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', fontSize: '0.9375rem' }}>
              You do not have the required permissions to view this page. This section is restricted to administrators only.
            </p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout" style={{ position: 'relative', overflowX: 'hidden' }}>
      {/* Background ambient decorative glowing orbs */}
      <div style={{
        position: 'fixed',
        top: '-10%',
        left: '20%',
        width: '50vw',
        height: '50vw',
        background: 'radial-gradient(circle, rgba(79, 70, 229, 0.05) 0%, transparent 70%)',
        filter: 'blur(120px)',
        zIndex: 0,
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed',
        bottom: '-10%',
        right: '0%',
        width: '40vw',
        height: '40vw',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.04) 0%, transparent 70%)',
        filter: 'blur(100px)',
        zIndex: 0,
        pointerEvents: 'none',
      }} />

      <Sidebar />
      <div className="main-content" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header title={title} subtitle={subtitle} />
        <main style={{ padding: '24px 0', flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}
