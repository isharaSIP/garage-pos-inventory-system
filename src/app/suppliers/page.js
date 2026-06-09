'use client';

import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import SearchBar from '@/components/ui/SearchBar';
import Modal from '@/components/ui/Modal';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function SuppliersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState(null); // Null for Add, Supplier object for Edit
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Suppliers
  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/suppliers');
      if (res.ok) {
        const data = await res.json();
        const list = data.suppliers || [];
        setSuppliers(list);
        setFilteredSuppliers(list);
      }
    } catch (err) {
      console.error('Failed to fetch suppliers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  // Handle local filtering
  useEffect(() => {
    if (!search.trim()) {
      setFilteredSuppliers(suppliers);
      return;
    }
    const q = search.toLowerCase();
    const filtered = suppliers.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.contactPerson?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q)
    );
    setFilteredSuppliers(filtered);
  }, [search, suppliers]);

  // Open Add Modal
  const handleAddOpen = () => {
    setCurrentSupplier(null);
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleEditOpen = (supplier) => {
    setCurrentSupplier(supplier);
    setFormData({
      name: supplier.name || '',
      contactPerson: supplier.contactPerson || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      address: supplier.address || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Delete supplier
  const handleDelete = async (supplier) => {
    if (!confirm(`Are you sure you want to delete supplier "${supplier.name}"?`)) return;

    try {
      const res = await fetch(`/api/suppliers/${supplier._id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        loadSuppliers();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete supplier');
      }
    } catch (err) {
      alert('Network error. Failed to delete supplier');
    }
  };

  // Submit Modal Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const isEdit = !!currentSupplier;
    const url = isEdit ? `/api/suppliers/${currentSupplier._id}` : '/api/suppliers';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setModalOpen(false);
        loadSuppliers();
      } else {
        setFormError(data.error || 'Failed to save supplier details');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Table Columns
  const columns = [
    { key: 'name', label: 'Supplier Name' },
    { key: 'contactPerson', label: 'Contact Person' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
  ];

  if (isAdmin) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="action-btn-edit"
            onClick={() => handleEditOpen(row)}
            aria-label={`Edit ${row.name}`}
          >
            <FiEdit2 size={14} />
          </button>
          <button
            className="action-btn-delete"
            onClick={() => handleDelete(row)}
            aria-label={`Delete ${row.name}`}
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ),
    });
  }

  return (
    <AppLayout
      title="Supplier Management"
      subtitle="View, search, and manage suppliers providing spare parts."
    >
      {/* Search and Action Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '24px',
          flexWrap: 'wrap',
        }}
      >
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search suppliers by name, contact, email..."
        />

        {isAdmin && (
          <Button variant="primary" onClick={handleAddOpen}>
            <FiPlus size={16} />
            Add Supplier
          </Button>
        )}
      </div>

      {/* Suppliers Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading suppliers...
        </div>
      ) : (
        <Table
          columns={columns}
          data={filteredSuppliers}
          emptyMessage="No suppliers found."
        />
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={currentSupplier ? 'Edit Supplier Details' : 'Add Supplier'}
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
            <Input
              label="Supplier Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. AutoParts Distributors"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Input
              label="Contact Person"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              placeholder="e.g. Rajesh Kumar"
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. +94-77-1234567"
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. sales@autoparts.com"
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label
              htmlFor="address"
              style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}
            >
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 45 Industrial Zone, Colombo"
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
                resize: 'vertical',
                minHeight: '80px',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {currentSupplier ? 'Update Supplier' : 'Add Supplier'}
            </Button>
          </div>
        </form>
      </Modal>

      <style>{`
        .action-btn-edit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(79, 70, 229, 0.08);
          border: 1px solid rgba(79, 70, 229, 0.15);
          color: var(--accent);
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          outline: none;
        }
        .action-btn-edit:hover {
          background: var(--accent);
          color: #ffffff;
          border-color: var(--accent);
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2);
          transform: translateY(-1px);
        }
        .action-btn-edit:active {
          transform: translateY(0);
        }

        .action-btn-delete {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.15);
          color: var(--danger);
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          outline: none;
        }
        .action-btn-delete:hover {
          background: var(--danger);
          color: #ffffff;
          border-color: var(--danger);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.2);
          transform: translateY(-1px);
        }
        .action-btn-delete:active {
          transform: translateY(0);
        }
      `}</style>
    </AppLayout>
  );
}
