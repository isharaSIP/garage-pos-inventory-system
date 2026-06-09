'use client';

import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { FiPlus, FiArrowUpRight, FiSliders } from 'react-icons/fi';

export default function StockManagementPage() {
  // Page state
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Form Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    partId: '',
    type: 'stock_in',
    quantity: 0,
    reason: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Spare parts list for dropdown selection
  const [parts, setParts] = useState([]);

  // Fetch Parts for selection
  useEffect(() => {
    async function loadParts() {
      try {
        const res = await fetch('/api/parts?limit=500');
        if (res.ok) {
          const data = await res.json();
          setParts(data.parts || []);
        }
      } catch (err) {
        console.error('Failed to load parts for selection:', err);
      }
    }
    loadParts();
  }, []);

  // Fetch Transactions list
  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/stock?page=${page}&limit=10`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
        setTotalPages(data.pages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch stock transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Open modal
  const handleOpenModal = () => {
    setFormData({
      partId: '',
      type: 'stock_in',
      quantity: 0,
      reason: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Submit transaction
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.partId) {
      setFormError('Please select a spare part');
      return;
    }

    if (formData.quantity === 0) {
      setFormError('Quantity cannot be zero');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setModalOpen(false);
        setPage(1);
        loadTransactions();
      } else {
        setFormError(data.error || 'Failed to submit stock transaction');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Table Columns
  const columns = [
    {
      key: 'createdAt',
      label: 'Date & Time',
      render: (val) => formatDate(val),
    },
    {
      key: 'partId',
      label: 'Part Details',
      render: (part) => (
        <div>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{part?.name || 'N/A'}</span>
          <br />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{part?.partNumber || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (val) => (
        <Badge variant={val === 'stock_in' ? 'success' : 'warning'}>
          {val === 'stock_in' ? 'Stock In' : 'Adjustment'}
        </Badge>
      ),
    },
    {
      key: 'quantity',
      label: 'Quantity Change',
      render: (val) => (
        <span
          style={{
            fontWeight: 700,
            color: val > 0 ? 'var(--success)' : 'var(--danger)',
          }}
        >
          {val > 0 ? `+${val}` : val}
        </span>
      ),
    },
    {
      key: 'previousStock',
      label: 'Stock Flow',
      render: (_, row) => (
        <span style={{ color: 'var(--text-secondary)' }}>
          {row.previousStock} &rarr;{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{row.newStock}</strong>
        </span>
      ),
    },
    { key: 'reason', label: 'Reason' },
    {
      key: 'performedBy',
      label: 'Performed By',
      render: (userObj) => userObj?.name || 'System',
    },
  ];

  return (
    <AppLayout
      title="Stock Management"
      subtitle="Log adjustments, record supply shipments, and track inventory audits."
      adminOnly={true}
    >
      {/* Header action bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '24px',
        }}
      >
        <Button variant="primary" onClick={handleOpenModal}>
          <FiPlus size={16} />
          Record Stock Action
        </Button>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading stock history...
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={transactions}
            emptyMessage="No stock transactions logged yet."
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Transaction Entry Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Stock Action"
        size="md"
      >
        <form onSubmit={handleFormSubmit}>
          {formError && (
            <div
              style={{
                padding: '12px',
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                marginBottom: '20px',
              }}
            >
              {formError}
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <Select
              label="Select Spare Part"
              name="partId"
              value={formData.partId}
              onChange={(e) => setFormData({ ...formData, partId: e.target.value })}
              options={parts.map((p) => ({
                value: p._id,
                label: `${p.name} (${p.partNumber}) — Stock: ${p.stockQuantity}`,
              }))}
              placeholder="Search / Choose a part"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Select
              label="Transaction Type"
              name="type"
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value,
                  // Auto-flip quantity sign if adjusting
                  quantity: e.target.value === 'stock_in' ? Math.abs(formData.quantity) : formData.quantity,
                })
              }
              options={[
                { value: 'stock_in', label: 'Stock In (Supply shipment)' },
                { value: 'adjustment', label: 'Adjustment (Audits, damage, etc.)' },
              ]}
              required
            />

            <Input
              label={formData.type === 'stock_in' ? 'Quantity to Add' : 'Quantity Change (negative for removal)'}
              name="quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Input
              label="Reason / Remarks"
              name="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g. Received new shipment from supplier, or Damaged during movement"
              required
            />
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Stock Action
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
