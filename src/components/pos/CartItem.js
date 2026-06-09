'use client';

import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';

export default function CartItem({ item, onUpdateQuantity, onRemoveItem }) {
  const price = item.price ?? item.sellingPrice ?? 0;
  const quantity = item.quantity || 1;
  const lineTotal = price * quantity;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(amount);

  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 20px',
    borderBottom: '1px solid var(--border)',
    transition: 'var(--transition)',
  };

  const qtyBtnStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    background: 'var(--bg-tertiary)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: '6px',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'var(--transition)',
    padding: 0,
  };

  return (
    <div
      style={rowStyle}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--bg-tertiary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
      }}
    >
      {/* Part info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'var(--text-primary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.name}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {item.partNumber && <span>{item.partNumber} • </span>}
          {formatCurrency(price)} each
        </div>
      </div>

      {/* Quantity controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          style={qtyBtnStyle}
          onClick={() => onUpdateQuantity(item._id || item.id, quantity - 1)}
          disabled={quantity <= 1}
          aria-label={`Decrease quantity of ${item.name}`}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent)';
            e.currentTarget.style.color = 'var(--accent)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          <FiMinus size={14} />
        </button>

        <span
          style={{
            minWidth: '32px',
            textAlign: 'center',
            fontSize: '0.9375rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          {quantity}
        </span>

        <button
          style={qtyBtnStyle}
          onClick={() => onUpdateQuantity(item._id || item.id, quantity + 1)}
          aria-label={`Increase quantity of ${item.name}`}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent)';
            e.currentTarget.style.color = 'var(--accent)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          <FiPlus size={14} />
        </button>
      </div>

      {/* Line total */}
      <span
        style={{
          fontSize: '0.9375rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          minWidth: '80px',
          textAlign: 'right',
          flexShrink: 0,
        }}
      >
        {formatCurrency(lineTotal)}
      </span>

      {/* Remove */}
      <button
        onClick={() => onRemoveItem(item._id || item.id)}
        aria-label={`Remove ${item.name} from cart`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '30px',
          height: '30px',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-muted)',
          borderRadius: '6px',
          cursor: 'pointer',
          transition: 'var(--transition)',
          flexShrink: 0,
          padding: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--danger-light)';
          e.currentTarget.style.color = 'var(--danger)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--text-muted)';
        }}
      >
        <FiTrash2 size={15} />
      </button>
    </div>
  );
}
