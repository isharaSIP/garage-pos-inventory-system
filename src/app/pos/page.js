'use client';

import { useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import ProductSearch from '@/components/pos/ProductSearch';
import Cart from '@/components/pos/Cart';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { FiDollarSign, FiCreditCard, FiUser, FiPhone, FiCheckCircle, FiFileText } from 'react-icons/fi';

export default function POSPage() {
  const [cartItems, setCartItems] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');

  // Checkout submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);

  // Add item to cart
  const handleAddToCart = (part) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => (item._id || item.id) === (part._id || part.id));
      const currentQty = existing ? existing.quantity : 0;
      const stockAvailable = part.stockQuantity ?? part.stock ?? 0;

      if (currentQty + 1 > stockAvailable) {
        alert(`Cannot add more. Only ${stockAvailable} items available in stock.`);
        return prevItems;
      }

      if (existing) {
        return prevItems.map((item) =>
          (item._id || item.id) === (part._id || part.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevItems, { ...part, quantity: 1 }];
    });
  };

  // Update item quantity in cart
  const handleUpdateQuantity = (itemId, newQty) => {
    const item = cartItems.find((i) => (i._id || i.id) === itemId);
    if (!item) return;

    const stockAvailable = item.stockQuantity ?? item.stock ?? 0;
    if (newQty > stockAvailable) {
      alert(`Cannot exceed stock quantity. Available: ${stockAvailable}`);
      return;
    }

    if (newQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((i) => ((i._id || i.id) === itemId ? { ...i, quantity: newQty } : i))
    );
  };

  // Remove item from cart
  const handleRemoveItem = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((i) => (i._id || i.id) !== itemId));
  };

  // Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.price ?? item.sellingPrice ?? 0) * (item.quantity || 1),
    0
  );
  const discountAmount = (subtotal * discountPercent) / 100;
  const grandTotal = subtotal - discountAmount;

  // Handle checkout
  const handleCheckout = async (e) => {
    e.preventDefault();
    setCheckoutError('');

    if (cartItems.length === 0) {
      setCheckoutError('Your cart is empty. Please add spare parts first.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Map cart items for API payload (expects partId and quantity)
      const payloadItems = cartItems.map((item) => ({
        partId: item._id || item.id,
        quantity: item.quantity,
      }));

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: payloadItems,
          discount: discountAmount, // Backend expects absolute discount in dollars
          paymentMethod,
          customerName,
          customerPhone,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setCompletedSale(data.sale);
        setSuccessModalOpen(true);
      } else {
        setCheckoutError(data.error || 'Failed to complete sale transaction');
      }
    } catch (err) {
      setCheckoutError('Network error. Failed to checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset checkout interface for new sale
  const handleResetSale = () => {
    setCartItems([]);
    setDiscountPercent(0);
    setCustomerName('');
    setCustomerPhone('');
    setPaymentMethod('cash');
    setCompletedSale(null);
    setSuccessModalOpen(false);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(amount || 0);

  return (
    <AppLayout
      title="POS Register"
      subtitle="Complete transactions, apply discounts, and generate printable receipts."
    >
      <div
        className="pos-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '24px',
          height: 'calc(100vh - 180px)',
          minHeight: '560px',
        }}
      >
        {/* Left Side: Product Search Catalog */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            overflow: 'visible', // For dropdown overflow
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Search Spare Parts
          </h2>
          <ProductSearch onAddToCart={handleAddToCart} />
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-sm)', padding: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <FiFileText size={32} style={{ marginBottom: '8px', opacity: 0.5, display: 'inline-block' }} />
              <p>Type parts in the input above to search compatibility, stock levels, and prices.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Cart and Customer Form */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            height: '100%',
          }}
        >
          {/* Cart items */}
          <div style={{ flex: 1, minHeight: '220px' }}>
            <Cart
              items={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              discount={discountPercent}
              onDiscountChange={setDiscountPercent}
            />
          </div>

          {/* Customer and checkout details form */}
          <form
            onSubmit={handleCheckout}
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {checkoutError && (
              <div
                style={{
                  padding: '10px 12px',
                  background: 'var(--danger-light)',
                  color: 'var(--danger)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                }}
              >
                {checkoutError}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input
                label="Customer Name"
                name="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. John Doe"
                style={{ fontSize: '0.875rem' }}
              />
              <Input
                label="Customer Phone"
                name="customerPhone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. +94-77-xxxxxxx"
                style={{ fontSize: '0.875rem' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', alignItems: 'flex-end' }}>
              <Select
                label="Payment Method"
                name="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={[
                  { value: 'cash', label: '💵 Cash' },
                  { value: 'card', label: '💳 Credit / Debit Card' },
                ]}
                placeholder="Select payment"
                required
              />

              <Button
                type="submit"
                variant="success"
                loading={isSubmitting}
                disabled={cartItems.length === 0}
                style={{ width: '100%', padding: '11px 16px', fontWeight: 700 }}
              >
                Checkout
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Checkout Receipt Modal */}
      {completedSale && (
        <Modal
          isOpen={successModalOpen}
          onClose={handleResetSale}
          title="Sale Completed Successfully"
          size="md"
        >
          <div style={{ textAlign: 'center', padding: '8px 0 20px' }}>
            <FiCheckCircle size={48} color="var(--success)" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Transaction Approved
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '2px' }}>
              Invoice {completedSale.invoiceNumber}
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '20px',
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              color: 'var(--text-primary)',
              marginBottom: '24px',
            }}
          >
            <div style={{ textAlign: 'center', fontWeight: 'bold', borderBottom: '1px dashed var(--border)', paddingBottom: '10px', marginBottom: '10px' }}>
              Eranga Motors - INVOICE
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Invoice:</span>
              <span>{completedSale.invoiceNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Date:</span>
              <span>{new Date(completedSale.createdAt).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Cashier:</span>
              <span>{completedSale.soldBy?.name || 'Staff'}</span>
            </div>
            {completedSale.customerName && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Customer:</span>
                <span>{completedSale.customerName}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px dashed var(--border)', paddingBottom: '10px' }}>
              <span>Payment:</span>
              <span>{completedSale.paymentMethod?.toUpperCase()}</span>
            </div>

            {/* Items */}
            <div style={{ marginBottom: '10px', borderBottom: '1px dashed var(--border)', paddingBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '6px' }}>
                <span>Item</span>
                <span>Qty x Price</span>
                <span>Total</span>
              </div>
              {completedSale.items?.map((item, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </span>
                  <span>{item.quantity} x {formatCurrency(item.unitPrice).replace('$', '').replace('LKR', '').replace('Rs.', '').trim()}</span>
                  <span>{formatCurrency(item.total)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Subtotal:</span>
              <span>{formatCurrency(completedSale.subtotal)}</span>
            </div>
            {completedSale.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--danger)' }}>
                <span>Discount:</span>
                <span>-{formatCurrency(completedSale.discount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1rem', color: 'var(--success)', marginTop: '4px' }}>
              <span>GRAND TOTAL:</span>
              <span>{formatCurrency(completedSale.totalAmount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Button variant="secondary" onClick={() => window.print()} style={{ flex: 1 }}>
              Print Receipt
            </Button>
            <Button variant="primary" onClick={handleResetSale} style={{ flex: 1 }}>
              Start New Sale
            </Button>
          </div>
        </Modal>
      )}

      <style>{`
        @media (max-width: 992px) {
          .pos-layout {
            grid-template-columns: 1fr !important;
            height: auto !important;
          }
        }
      `}</style>
    </AppLayout>
  );
}
