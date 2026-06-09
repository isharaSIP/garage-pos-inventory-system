'use client';

import CartItem from '@/components/pos/CartItem';
import { FiShoppingCart, FiPercent } from 'react-icons/fi';

export default function Cart({
  items = [],
  onUpdateQuantity,
  onRemoveItem,
  discount = 0,
  onDiscountChange,
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.price ?? item.sellingPrice ?? 0) * (item.quantity || 1),
    0
  );
  const discountAmount = (subtotal * (discount || 0)) / 100;
  const grandTotal = subtotal - discountAmount;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(amount);

  const containerStyle = {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '18px 20px',
    borderBottom: '1px solid var(--border)',
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <FiShoppingCart size={18} />
        Cart
        {items.length > 0 && (
          <span
            style={{
              marginLeft: 'auto',
              padding: '2px 10px',
              borderRadius: '999px',
              background: 'var(--accent-light)',
              color: 'var(--accent)',
              fontSize: '0.8125rem',
              fontWeight: 600,
            }}
          >
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Items */}
      <div style={{ flex: 1, overflowY: 'auto', padding: items.length > 0 ? '8px 0' : '0' }}>
        {items.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '48px 20px',
              color: 'var(--text-muted)',
              gap: '12px',
            }}
          >
            <FiShoppingCart size={40} />
            <p style={{ fontSize: '0.9375rem' }}>Cart is empty</p>
            <p style={{ fontSize: '0.8125rem' }}>Search and add parts to get started</p>
          </div>
        ) : (
          items.map((item, index) => (
            <CartItem
              key={item._id || item.id || index}
              item={item}
              onUpdateQuantity={onUpdateQuantity}
              onRemoveItem={onRemoveItem}
            />
          ))
        )}
      </div>

      {/* Totals */}
      {items.length > 0 && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            padding: '20px',
          }}
        >
          {/* Subtotal */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '12px',
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Subtotal</span>
            <span style={{ fontWeight: 500 }}>{formatCurrency(subtotal)}</span>
          </div>

          {/* Discount */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
              gap: '12px',
            }}
          >
            <span
              style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FiPercent size={14} />
              Discount
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="number"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => onDiscountChange?.(Number(e.target.value))}
                aria-label="Discount percentage"
                style={{
                  width: '64px',
                  padding: '6px 8px',
                  fontSize: '0.875rem',
                  color: 'var(--text-primary)',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  outline: 'none',
                  textAlign: 'center',
                }}
              />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>%</span>
              {discountAmount > 0 && (
                <span style={{ fontSize: '0.8125rem', color: 'var(--danger)', fontWeight: 500 }}>
                  -{formatCurrency(discountAmount)}
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid var(--border)', margin: '12px 0' }} />

          {/* Grand total */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '1.125rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}
          >
            <span>Total</span>
            <span style={{ color: 'var(--success)', fontSize: '1.25rem' }}>
              {formatCurrency(grandTotal)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
