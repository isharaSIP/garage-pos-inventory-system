'use client';

import { useState, useEffect } from 'react';
import { FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import Badge from '@/components/ui/Badge';

export default function LowStockAlert() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLowStock = async () => {
      try {
        const res = await fetch('/api/parts/low-stock');
        if (!res.ok) throw new Error('Failed to fetch low stock data');
        const data = await res.json();
        setItems(data.parts || data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLowStock();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-widget-card">
        <div className="widget-header">
          <FiAlertTriangle size={18} className="widget-icon warning" />
          <span>Low Stock Alerts</span>
        </div>
        <div className="widget-state-msg">
          <div className="widget-spinner" />
          <p>Loading stock levels...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-widget-card">
        <div className="widget-header">
          <FiAlertTriangle size={18} className="widget-icon warning" />
          <span>Low Stock Alerts</span>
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
          <FiAlertTriangle size={18} className="widget-icon warning" />
          <span>Low Stock Alerts</span>
        </div>
        {items.length > 0 && (
          <Badge variant="warning">{items.length} items</Badge>
        )}
      </div>

      {items.length === 0 ? (
        <div className="healthy-stock-msg">
          <FiCheckCircle size={20} className="healthy-icon" />
          <span>All stock levels healthy</span>
        </div>
      ) : (
        <div className="stock-list-container">
          {items.map((item, index) => {
            const isOut = (item.stockQuantity ?? item.currentStock ?? item.stock ?? 0) === 0;
            return (
              <div key={item._id || item.id || index} className="stock-item-row">
                <div className={`stock-item-indicator ${isOut ? 'out-of-stock' : 'low-stock'}`}>
                  <FiAlertTriangle size={15} />
                </div>

                <div className="stock-item-info">
                  <div className="stock-part-name">{item.name}</div>
                  {item.partNumber && (
                    <div className="stock-part-num">{item.partNumber}</div>
                  )}
                </div>

                <div className="stock-item-details">
                  <div className="stock-ratio">
                    <span className={`stock-qty ${isOut ? 'out' : 'low'}`}>
                      {item.stockQuantity ?? item.currentStock ?? item.stock ?? 0}
                    </span>
                    <span className="stock-reorder-sep">/</span>
                    <span className="stock-reorder">
                      {item.reorderLevel ?? item.minStock ?? 0}
                    </span>
                  </div>
                  <Badge variant={isOut ? 'danger' : 'warning'}>
                    {isOut ? 'Out of Stock' : 'Low Stock'}
                  </Badge>
                </div>
              </div>
            );
          })}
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
        .widget-icon.warning {
          color: var(--warning);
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
          border-top-color: var(--warning);
          border-radius: 50%;
          animation: widget-spin 1s linear infinite;
        }
        @keyframes widget-spin {
          to { transform: rotate(360deg); }
        }
        .healthy-stock-msg {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 40px 16px;
          color: var(--success);
          font-size: 0.9375rem;
          font-weight: 700;
        }
        .healthy-icon {
          color: var(--success);
        }
        .stock-list-container {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .stock-item-row {
          display: flex;
          align-items: center;
          padding: 12px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.5);
          gap: 16px;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          border-radius: 12px;
        }
        .stock-item-row:last-child {
          border-bottom: none;
        }
        .stock-item-row:hover {
          background: rgba(255, 255, 255, 0.85);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.06);
          border-bottom-color: transparent;
        }
        .stock-item-indicator {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.25s ease;
        }
        .stock-item-indicator.out-of-stock {
          background: var(--danger-light);
          color: var(--danger);
          border: 1px solid rgba(220, 38, 38, 0.08);
        }
        .stock-item-indicator.low-stock {
          background: var(--warning-light);
          color: var(--warning);
          border: 1px solid rgba(217, 119, 6, 0.08);
        }
        .stock-item-row:hover .stock-item-indicator.out-of-stock {
          background: var(--danger);
          color: #ffffff;
          border-color: var(--danger);
          box-shadow: 0 4px 10px rgba(220, 38, 38, 0.2);
          transform: scale(1.05);
        }
        .stock-item-row:hover .stock-item-indicator.low-stock {
          background: var(--warning);
          color: #ffffff;
          border-color: var(--warning);
          box-shadow: 0 4px 10px rgba(217, 119, 6, 0.2);
          transform: scale(1.05);
        }
        .stock-item-info {
          flex: 1;
          min-width: 0;
        }
        .stock-part-name {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .stock-part-num {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .stock-item-details {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .stock-ratio {
          display: flex;
          align-items: baseline;
          gap: 2px;
          font-size: 0.8125rem;
        }
        .stock-qty {
          font-weight: 800;
          font-size: 0.9375rem;
        }
        .stock-qty.out {
          color: var(--danger);
        }
        .stock-qty.low {
          color: var(--warning);
        }
        .stock-reorder-sep {
          color: var(--text-muted);
          font-size: 0.75rem;
        }
        .stock-reorder {
          color: var(--text-secondary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
