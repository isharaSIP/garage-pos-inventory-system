'use client';

import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import SearchBar from '@/components/ui/SearchBar';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

const CATEGORIES = [
  { value: 'Brakes', label: 'Brakes' },
  { value: 'Engine', label: 'Engine' },
  { value: 'Electrical', label: 'Electrical' },
  { value: 'Suspension', label: 'Suspension' },
  { value: 'Transmission', label: 'Transmission' },
  { value: 'Body', label: 'Body' },
  { value: 'Filters', label: 'Filters' },
  { value: 'Lighting', label: 'Lighting' },
  { value: 'Other', label: 'Other' },
];

export default function InventoryPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Filters and state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [parts, setParts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Form Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentPart, setCurrentPart] = useState(null); // Null for Add, Part object for Edit
  const [formData, setFormData] = useState({
    partNumber: '',
    name: '',
    category: '',
    compatibleVehicle: '',
    brand: '',
    costPrice: '',
    sellingPrice: '',
    profitPrice: '',
    stockQuantity: 0,
    reorderLevel: 5,
    supplierName: '',
    description: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Suppliers for the dropdown
  const [suppliers, setSuppliers] = useState([]);

  // Fetch Suppliers
  useEffect(() => {
    async function loadSuppliers() {
      try {
        const res = await fetch('/api/suppliers');
        if (res.ok) {
          const data = await res.json();
          setSuppliers(data.suppliers || []);
        }
      } catch (err) {
        console.error('Failed to load suppliers:', err);
      }
    }
    loadSuppliers();
  }, []);

  // Fetch Parts
  const loadParts = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        search,
        category,
        page: page.toString(),
        limit: '10',
      });
      const res = await fetch(`/api/parts?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setParts(data.parts || []);
        setTotalPages(data.pages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch parts:', err);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    loadParts();
  }, [loadParts]);

  // Handle Search input
  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  // Handle Category select
  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  // Open Add Modal
  const handleAddOpen = () => {
    setCurrentPart(null);
    setFormData({
      partNumber: '',
      name: '',
      category: '',
      compatibleVehicle: '',
      brand: '',
      costPrice: '',
      sellingPrice: '',
      profitPrice: '',
      stockQuantity: 0,
      reorderLevel: 5,
      supplierName: '',
      description: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleEditOpen = (part) => {
    setCurrentPart(part);
    const cost = part.costPrice ?? 0;
    const selling = part.sellingPrice ?? 0;
    const profit =
      part.profitPrice !== undefined && part.profitPrice !== null
        ? part.profitPrice
        : Math.round((selling - cost) * 100) / 100;

    setFormData({
      partNumber: part.partNumber || '',
      name: part.name || '',
      category: part.category || '',
      compatibleVehicle: part.compatibleVehicle || '',
      brand: part.brand || '',
      costPrice: cost,
      sellingPrice: selling,
      profitPrice: profit,
      stockQuantity: part.stockQuantity || 0,
      reorderLevel: part.reorderLevel ?? 5,
      supplierName: part.supplierName || '',
      description: part.description || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Handlers for auto-calculating profit and selling prices
  const handleCostChange = (e) => {
    const rawCost = e.target.value;
    setFormData((prev) => {
      if (rawCost === '') {
        return { ...prev, costPrice: '', profitPrice: '' };
      }
      const numCost = parseFloat(rawCost) || 0;
      let newProfit = prev.profitPrice;
      let newSelling = prev.sellingPrice;

      if (prev.sellingPrice !== '' && !isNaN(parseFloat(prev.sellingPrice))) {
        newProfit = Math.round((parseFloat(prev.sellingPrice) - numCost) * 100) / 100;
      } else if (prev.profitPrice !== '' && !isNaN(parseFloat(prev.profitPrice))) {
        newSelling = Math.round((numCost + parseFloat(prev.profitPrice)) * 100) / 100;
      }

      return {
        ...prev,
        costPrice: rawCost,
        sellingPrice: newSelling,
        profitPrice: newProfit,
      };
    });
  };

  const handleSellingChange = (e) => {
    const rawSelling = e.target.value;
    setFormData((prev) => {
      if (rawSelling === '') {
        return { ...prev, sellingPrice: '', profitPrice: '' };
      }
      const numSelling = parseFloat(rawSelling) || 0;
      const numCost = prev.costPrice === '' ? 0 : parseFloat(prev.costPrice) || 0;
      const newProfit = Math.round((numSelling - numCost) * 100) / 100;

      return {
        ...prev,
        sellingPrice: rawSelling,
        profitPrice: newProfit,
      };
    });
  };

  const handleProfitChange = (e) => {
    const rawProfit = e.target.value;
    setFormData((prev) => {
      if (rawProfit === '') {
        return { ...prev, profitPrice: '' };
      }
      const numProfit = parseFloat(rawProfit) || 0;
      const numCost = prev.costPrice === '' ? 0 : parseFloat(prev.costPrice) || 0;
      const newSelling = Math.round((numCost + numProfit) * 100) / 100;

      return {
        ...prev,
        profitPrice: rawProfit,
        sellingPrice: newSelling,
      };
    });
  };

  // Delete part
  const handleDelete = async (part) => {
    if (!confirm(`Are you sure you want to delete "${part.name}"?`)) return;

    try {
      const res = await fetch(`/api/parts/${part._id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        loadParts();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete part');
      }
    } catch (err) {
      alert('Network error. Failed to delete part');
    }
  };

  // Submit Modal Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const isEdit = !!currentPart;
    const url = isEdit ? `/api/parts/${currentPart._id}` : '/api/parts';
    const method = isEdit ? 'PUT' : 'POST';

    const cost = parseFloat(formData.costPrice) || 0;
    const selling = parseFloat(formData.sellingPrice) || 0;
    const profit = Math.round((selling - cost) * 100) / 100;

    const payload = {
      ...formData,
      costPrice: cost,
      sellingPrice: selling,
      profitPrice: profit,
      stockQuantity: parseInt(formData.stockQuantity) || 0,
      reorderLevel: parseInt(formData.reorderLevel) || 0,
    };

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setModalOpen(false);
        loadParts();
      } else {
        setFormError(data.error || 'Failed to save part information');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(val);

  // Table Columns config
  const columns = [
    { key: 'partNumber', label: 'Part Number' },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'brand', label: 'Brand' },
    {
      key: 'stockQuantity',
      label: 'Stock Quantity',
      render: (val, row) => (
        <span
          style={{
            fontWeight: 600,
            color: val <= (row.reorderLevel || 5) ? 'var(--danger)' : 'var(--success)',
          }}
        >
          {val} {val <= (row.reorderLevel || 5) && ' (Low)'}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            key: 'costPrice',
            label: 'Cost Price',
            render: (val) => formatCurrency(val),
          },
        ]
      : []),
    {
      key: 'sellingPrice',
      label: 'Selling Price',
      render: (val) => formatCurrency(val),
    },
    ...(isAdmin
      ? [
          {
            key: 'profitPrice',
            label: 'Profit Price',
            render: (val, row) => {
              const profit =
                val !== undefined && val !== null && !isNaN(val) && val !== ''
                  ? Number(val)
                  : (Number(row.sellingPrice) || 0) - (Number(row.costPrice) || 0);
              return (
                <span
                  style={{
                    fontWeight: 600,
                    color: profit >= 0 ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {formatCurrency(profit)}
                </span>
              );
            },
          },
        ]
      : []),
    { key: 'supplierName', label: 'Supplier' },
  ];

  if (isAdmin) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="action-btn-edit"
            onClick={(e) => {
              e.stopPropagation();
              handleEditOpen(row);
            }}
            aria-label={`Edit ${row.name}`}
          >
            <FiEdit2 size={14} />
          </button>
          <button
            className="action-btn-delete"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(row);
            }}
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
      title="Inventory Management"
      subtitle="View, search, and manage vehicle spare parts stock levels."
    >
      {/* Search and Filter toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', gap: '16px', flex: 1, minWidth: '280px', maxWidth: '600px' }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            onSearch={handleSearchChange}
            placeholder="Search parts by name, number, brand..."
          />
          <div style={{ width: '180px' }}>
            <select
              value={category}
              onChange={handleCategoryChange}
              aria-label="Category filter"
              className="form-select"
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isAdmin && (
          <Button variant="primary" onClick={handleAddOpen}>
            <FiPlus size={16} />
            Add Part
          </Button>
        )}
      </div>

      {/* Parts Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading parts list...
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            data={parts}
            emptyMessage="No spare parts match your query."
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={currentPart ? 'Edit Spare Part' : 'Add Spare Part'}
        size="lg"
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Input
              label="Part Number"
              name="partNumber"
              value={formData.partNumber}
              onChange={(e) => setFormData({ ...formData, partNumber: e.target.value })}
              placeholder="e.g. BRK-003"
              required
            />
            <Input
              label="Part Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ceramic Front Brake Pads"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Select
              label="Category"
              name="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={CATEGORIES}
              placeholder="Select a category"
              required
            />
            <Input
              label="Brand"
              name="brand"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              placeholder="e.g. Bosch"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Input
              label="Compatible Vehicles"
              name="compatibleVehicle"
              value={formData.compatibleVehicle}
              onChange={(e) => setFormData({ ...formData, compatibleVehicle: e.target.value })}
              placeholder="e.g. Toyota Corolla 2018-2023"
            />
            <Select
              label="Supplier"
              name="supplierName"
              value={formData.supplierName}
              onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
              options={suppliers.map((s) => ({ value: s.name, label: s.name }))}
              placeholder="Select a supplier"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Input
              label="Cost Price (LKR)"
              name="costPrice"
              type="number"
              min="0"
              step="0.01"
              value={formData.costPrice}
              onChange={handleCostChange}
              required
            />
            <Input
              label="Selling Price (LKR)"
              name="sellingPrice"
              type="number"
              min="0"
              step="0.01"
              value={formData.sellingPrice}
              onChange={handleSellingChange}
              required
            />
            <Input
              label="Profit Price (LKR)"
              name="profitPrice"
              type="number"
              step="0.01"
              value={formData.profitPrice}
              onChange={handleProfitChange}
              placeholder="Auto-calculated"
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: !currentPart ? '1fr 1fr' : '1fr',
              gap: '16px',
              marginBottom: '16px',
              maxWidth: !currentPart ? '100%' : '50%',
            }}
          >
            <Input
              label="Reorder Alert Level"
              name="reorderLevel"
              type="number"
              min="0"
              value={formData.reorderLevel}
              onChange={(e) => setFormData({ ...formData, reorderLevel: parseInt(e.target.value) || 0 })}
              required
            />
            {!currentPart && (
              <Input
                label="Initial Stock Quantity"
                name="stockQuantity"
                type="number"
                min="0"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                required
              />
            )}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label
              htmlFor="description"
              className="form-label"
              style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px' }}
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide a detailed description of the part..."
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
              }}
            />
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {currentPart ? 'Update Part' : 'Add Part'}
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
