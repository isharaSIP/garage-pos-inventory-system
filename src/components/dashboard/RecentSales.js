'use client';

import { useState, useEffect } from 'react';
import { FiClock, FiFileText } from 'react-icons/fi';
import Badge from '@/components/ui/Badge';

export default function RecentSales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await fetch('/api/sales?limit=5');
        if (!res.ok) throw new Error('Failed to fetch recent sales');
        const data = await res.json();
        setSales(data.sales || data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(amount || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const paymentMethodVariant = (method) => {
    switch (method?.toLowerCase()) {
      case 'cash': return 'success';
      case 'card': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <div className="dashboard-widget-card">
        <div className="widget-header">
          <FiClock size={18} className="widget-icon" />
          <span>Recent Sales</span>
        </div>
        <div className="widget-state-msg">
          <div className="widget-spinner" />
          <p>Loading recent sales...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-widget-card">
        <div className="widget-header">
          <FiClock size={18} className="widget-icon" />
          <span>Recent Sales</span>
        </div>
        <div className="widget-state-msg error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-widget-card">
      <div className="widget-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiClock size={18} className="widget-icon" />
          <span>Recent Sales</span>
        </div>
        <span className="widget-badge-count">{sales.length} today</span>
      </div>

      {sales.length === 0 ? (
        <div className="widget-state-msg empty">
          <p>No recent sales transactions recorded.</p>
        </div>
      ) : (
        <div className="sales-list-container">
          {sales.map((sale, index) => (
            <div key={sale._id || sale.id || index} className="sale-item-row">
              <div className="sale-item-avatar">
                <FiFileText size={16} />
              </div>
              
              <div className="sale-item-info">
                <div className="sale-invoice-num">
                  {sale.invoiceNumber || `#${String(index + 1).padStart(4, '0')}`}
                </div>
                <div className="sale-date">
                  {formatDate(sale.createdAt || sale.date)}
                </div>
              </div>

              <div className="sale-item-meta">
                <Badge variant={paymentMethodVariant(sale.paymentMethod)}>
                  {sale.paymentMethod || 'Cash'}
                </Badge>
                <span className="sale-amount-val">
                  {formatCurrency(sale.total || sale.totalAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .dashboard-widget-card {
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.65);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 10px 30px -10px rgba(15, 23, 42, 0.04);
        }
        .widget-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          font-size: 1rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }
        .widget-icon {
          color: var(--accent);
        }
        .widget-badge-count {
          font-size: 0.75rem;
          color: var(--accent);
          background: var(--accent-light);
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-weight: 700;
        }
        .widget-state-msg {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
          color: var(--text-muted);
          gap: 12px;
          font-size: 0.875rem;
        }
        .widget-state-msg.error {
          color: var(--danger);
        }
        .widget-spinner {
          width: 24px;
          height: 24px;
          border: 2px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: widget-spin 1s linear infinite;
        }
        @keyframes widget-spin {
          to { transform: rotate(360deg); }
        }
        .sales-list-container {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .sale-item-row {
          display: flex;
          align-items: center;
          padding: 12px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.5);
          gap: 16px;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          border-radius: 12px;
        }
        .sale-item-row:last-child {
          border-bottom: none;
        }
        .sale-item-row:hover {
          background: rgba(255, 255, 255, 0.85);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.06);
          border-bottom-color: transparent;
        }
        .sale-item-avatar {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: var(--accent-light);
          color: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid rgba(79, 70, 229, 0.08);
          transition: all 0.25s ease;
        }
        .sale-item-row:hover .sale-item-avatar {
          background: var(--accent);
          color: #ffffff;
          border-color: var(--accent);
          box-shadow: 0 4px 10px rgba(79, 70, 229, 0.2);
          transform: scale(1.05);
        }
        .sale-item-info {
          flex: 1;
          min-width: 0;
        }
        .sale-invoice-num {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .sale-date {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .sale-item-meta {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .sale-amount-val {
          font-size: 0.9375rem;
          font-weight: 800;
          color: var(--success);
        }
      `}</style>
    </div>
  );
}
