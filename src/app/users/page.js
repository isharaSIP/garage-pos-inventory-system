'use client';

import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/hooks/useAuth';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import SearchBar from '@/components/ui/SearchBar';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { FiPlus, FiUserPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function UsersPage() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null); // Null for Add, User object for Edit
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Users
  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        const list = data.users || [];
        setUsers(list);
        setFilteredUsers(list);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Local filter
  useEffect(() => {
    if (!search.trim()) {
      setFilteredUsers(users);
      return;
    }
    const q = search.toLowerCase();
    const filtered = users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
    setFilteredUsers(filtered);
  }, [search, users]);

  // Open Add Modal
  const handleAddOpen = () => {
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'staff',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleEditOpen = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '', // Leave empty unless changing
      role: user.role || 'staff',
    });
    setFormError('');
    setModalOpen(true);
  };

  // Delete user
  const handleDelete = async (user) => {
    if (user._id === currentUser?.id) {
      alert('You cannot delete your own account.');
      return;
    }

    if (!confirm(`Are you sure you want to delete user "${user.name}"?`)) return;

    try {
      const res = await fetch(`/api/users/${user._id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        loadUsers();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete user');
      }
    } catch (err) {
      alert('Network error. Failed to delete user');
    }
  };

  // Submit Modal form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const isEdit = !!selectedUser;
    if (!isEdit && !formData.password) {
      setFormError('Password is required for new accounts');
      return;
    }

    setSubmitting(true);

    const url = isEdit ? `/api/users/${selectedUser._id}` : '/api/users';
    const method = isEdit ? 'PUT' : 'POST';

    // Prepare body payload (exclude password if blank on edit)
    const payload = { ...formData };
    if (isEdit && !payload.password) {
      delete payload.password;
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setModalOpen(false);
        loadUsers();
      } else {
        setFormError(data.error || 'Failed to save account details');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Table Columns config
  const columns = [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email Address' },
    {
      key: 'role',
      label: 'Access Role',
      render: (val) => (
        <Badge variant={val === 'admin' ? 'info' : 'default'}>
          {val === 'admin' ? 'Admin' : 'Staff'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined Date',
      render: (val) => formatDate(val),
    },
    {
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
            disabled={row._id === currentUser?.id}
            aria-label={`Delete ${row.name}`}
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppLayout
      title="User Account Management"
      subtitle="Provision access levels, reset credentials, and audit administrative roles."
      adminOnly={true}
    >
      {/* Search and action header */}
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
          placeholder="Search accounts by name or email..."
        />

        <Button variant="primary" onClick={handleAddOpen}>
          <FiUserPlus size={16} />
          Add System User
        </Button>
      </div>

      {/* Users Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading user records...
        </div>
      ) : (
        <Table
          columns={columns}
          data={filteredUsers}
          emptyMessage="No system users found."
        />
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedUser ? 'Edit User Account' : 'Provision User Account'}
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
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Walter White"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. walter@garage.com"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Input
              label={selectedUser ? 'New Password (leave blank to keep unchanged)' : 'Account Password'}
              name="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              required={!selectedUser}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Select
              label="Access Role"
              name="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              options={[
                { value: 'staff', label: 'Staff (Can cashier sales and browse inventory)' },
                { value: 'admin', label: 'Admin (Full database mutation and metrics reports access)' },
              ]}
              placeholder="Select account role"
              required
            />
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {selectedUser ? 'Update Account' : 'Provision Account'}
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
        .action-btn-delete:hover:not(:disabled) {
          background: var(--danger);
          color: #ffffff;
          border-color: var(--danger);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.2);
          transform: translateY(-1px);
        }
        .action-btn-delete:active:not(:disabled) {
          transform: translateY(0);
        }
        .action-btn-delete:disabled {
          background: rgba(226, 232, 240, 0.4);
          border-color: rgba(226, 232, 240, 0.6);
          color: var(--text-muted);
          cursor: not-allowed;
          box-shadow: none;
          transform: none;
          opacity: 0.5;
        }
      `}</style>
    </AppLayout>
  );
}
