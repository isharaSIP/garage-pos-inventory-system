'use client';

import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import SearchBar from '@/components/ui/SearchBar';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { FiEye, FiCalendar, FiPrinter } from 'react-icons/fi';

export default function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Selected Sale Modal state
  const [selectedSale, setSelectedSale] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch sales log
  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (search.trim()) queryParams.append('search', search);
      if (startDate) queryParams.append('startDate', startDate);
      if (endDate) queryParams.append('endDate', endDate);

      const res = await fetch(`/api/sales?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSales(data.sales || []);
        setTotalPages(data.pages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch sales history:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, startDate, endDate]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  // Handle filter changes
  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadSales();
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  // View invoice details
  const handleViewDetails = (sale) => {
    setSelectedSale(sale);
    setModalOpen(true);
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(val || 0);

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

  // Table Columns config
  const columns = [
    { key: 'invoiceNumber', label: 'Invoice No.' },
    {
      key: 'createdAt',
      label: 'Date & Time',
      render: (val) => formatDate(val),
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (_, row) => (
        <div>
          <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
            {row.customerName || 'Walk-in'}
          </span>
          {row.customerPhone && (
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {row.customerPhone}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items Purchased',
      render: (items) => (items ? items.length : 0),
    },
    {
      key: 'paymentMethod',
      label: 'Payment',
      render: (val) => (
        <Badge variant={val === 'cash' ? 'success' : 'info'}>
          {val === 'cash' ? 'Cash' : 'Card'}
        </Badge>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total Paid',
      render: (val) => (
        <strong style={{ color: 'var(--success)' }}>{formatCurrency(val)}</strong>
      ),
    },
    {
      key: 'soldBy',
      label: 'Sold By',
      render: (val) => val?.name || 'Staff',
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleViewDetails(row)}
          aria-label={`View Invoice ${row.invoiceNumber}`}
          style={{ padding: '6px' }}
        >
          <FiEye size={14} />
        </Button>
      ),
    },
  ];

  return (
    <AppLayout
      title="Sales History"
      subtitle="Track completed sales transactions, view customer invoices, and print receipts."
    >
      {/* Filtering Toolbar */}
      <form
        onSubmit={handleFilterSubmit}
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'flex-end',
          marginBottom: '24px',
        }}
      >
        <div style={{ flex: '1 1 240px' }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            onSearch={handleSearchChange}
            placeholder="Search by invoice number..."
          />
        </div>

        <div style={{ width: '150px' }}>
          <label
            htmlFor="startDate"
            style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}
          >
            Start Date
          </label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ width: '150px' }}>
          <label
            htmlFor="endDate"
            style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}
          >
            End Date
          </label>
          <input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Button type="submit" variant="primary">
            Apply
          </Button>
          {(startDate || endDate || search) && (
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear
            </Button>
          )}
        </div>
      </form>

      {/* Sales Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading transaction logs...
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={sales}
            emptyMessage="No sales transactions found matching selected filters."
            onRowClick={handleViewDetails}
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Invoice Details Overlay Modal */}
      {selectedSale && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Invoice Details: ${selectedSale.invoiceNumber}`}
          size="md"
        >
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
              GARAGE POS INVOICE
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Invoice:</span>
              <span>{selectedSale.invoiceNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Date:</span>
              <span>{formatDate(selectedSale.createdAt)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Cashier:</span>
              <span>{selectedSale.soldBy?.name || 'Staff'}</span>
            </div>
            {selectedSale.customerName && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Customer:</span>
                <span>{selectedSale.customerName}</span>
              </div>
            )}
            {selectedSale.customerPhone && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Phone:</span>
                <span>{selectedSale.customerPhone}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px dashed var(--border)', paddingBottom: '10px' }}>
              <span>Payment:</span>
              <span>{selectedSale.paymentMethod?.toUpperCase()}</span>
            </div>

            {/* Items */}
            <div style={{ marginBottom: '10px', borderBottom: '1px dashed var(--border)', paddingBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '6px' }}>
                <span>Item</span>
                <span>Qty x Price</span>
                <span>Total</span>
              </div>
              {selectedSale.items?.map((item, index) => (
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
              <span>{formatCurrency(selectedSale.subtotal)}</span>
            </div>
            {selectedSale.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--danger)' }}>
                <span>Discount:</span>
                <span>-{formatCurrency(selectedSale.discount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1rem', color: 'var(--success)', marginTop: '4px' }}>
              <span>GRAND TOTAL:</span>
              <span>{formatCurrency(selectedSale.totalAmount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => window.print()}>
              <FiPrinter size={16} />
              Print Receipt
            </Button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
