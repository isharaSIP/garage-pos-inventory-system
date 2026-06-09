'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import SummaryCard from '@/components/dashboard/SummaryCard';
import RecentSales from '@/components/dashboard/RecentSales';
import LowStockAlert from '@/components/dashboard/LowStockAlert';
import { useAuth } from '@/hooks/useAuth';
import {
  FiShoppingCart,
  FiPackage,
  FiTruck,
  FiAlertTriangle,
} from 'react-icons/fi';
import { TbCoins } from 'react-icons/tb';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todaySalesCount: 0,
    lowStockCount: 0,
    totalPartsCount: 0,
    totalSuppliersCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      if (!user) return;
      setLoading(true);
      try {
        let todayRevenue = 0;
        let todaySalesCount = 0;
        let totalPartsCount = 0;
        let totalSuppliersCount = 0;
        let lowStockCount = 0;

        // 1. Fetch low stock count (accessible by staff & admin)
        try {
          const res = await fetch('/api/parts/low-stock');
          if (res.ok) {
            const data = await res.json();
            lowStockCount = (data.parts || data || []).length;
          }
        } catch (e) {
          console.error(e);
        }

        // 2. Fetch suppliers count (accessible by staff & admin)
        try {
          const res = await fetch('/api/suppliers');
          if (res.ok) {
            const data = await res.json();
            totalSuppliersCount = (data.suppliers || data || []).length;
          }
        } catch (e) {
          console.error(e);
        }

        // 3. Fetch total parts count (accessible by staff & admin)
        try {
          const res = await fetch('/api/parts?limit=1');
          if (res.ok) {
            const data = await res.json();
            totalPartsCount = data.total || 0;
          }
        } catch (e) {
          console.error(e);
        }

        // 4. Fetch daily sales
        if (user.role === 'admin') {
          // Admins can hit the report endpoint
          try {
            const res = await fetch('/api/reports/daily-sales');
            if (res.ok) {
              const data = await res.json();
              todayRevenue = data.totalAmount || 0;
              todaySalesCount = data.totalSales || 0;
            }
          } catch (e) {
            console.error(e);
          }
        } else {
          // Staff can query today's sales from /api/sales and filter
          try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const res = await fetch(`/api/sales?startDate=${today.toISOString()}&limit=100`);
            if (res.ok) {
              const data = await res.json();
              const salesList = data.sales || data || [];
              todaySalesCount = salesList.length;
              todayRevenue = salesList.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
            }
          } catch (e) {
            console.error(e);
          }
        }

        setStats({
          todayRevenue,
          todaySalesCount,
          lowStockCount,
          totalPartsCount,
          totalSuppliersCount,
        });
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, [user]);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(val);

  return (
    <AppLayout
      title="Dashboard"
      subtitle={
        user
          ? `Welcome back, ${user.name || 'User'}! Here is an overview of the garage today.`
          : 'Welcome to Garage POS'
      }
    >
      <div className="dashboard-content-fade">
        {/* Overview Cards */}
        <div className="summary-cards" style={{ marginBottom: '24px' }}>
          <SummaryCard
            title="Today's Revenue"
            value={loading ? '...' : formatCurrency(stats.todayRevenue)}
            icon={TbCoins}
            color="var(--success)"
          />
          <SummaryCard
            title="Sales Count"
            value={loading ? '...' : stats.todaySalesCount}
            icon={FiShoppingCart}
            color="var(--accent)"
          />
          <SummaryCard
            title="Low Stock Items"
            value={loading ? '...' : stats.stats?.lowStockCount ?? stats.lowStockCount}
            icon={FiAlertTriangle}
            color={stats.lowStockCount > 0 ? 'var(--danger)' : 'var(--warning)'}
          />
          <SummaryCard
            title="Total Parts"
            value={loading ? '...' : stats.totalPartsCount}
            icon={FiPackage}
            color="var(--info)"
          />
          {/* <SummaryCard
            title="Active Suppliers"
            value={loading ? '...' : stats.totalSuppliersCount}
            icon={FiTruck}
            color="var(--text-secondary)"
          /> */}
        </div>

        {/* Grid for Recent Sales & Low Stock List */}
        <div
          className="dashboard-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '3fr 2fr',
            gap: '24px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <RecentSales />
          </div>
          <div style={{ minWidth: 0 }}>
            <LowStockAlert />
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-content-fade {
          animation: dashboardFadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes dashboardFadeIn {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @media (max-width: 1024px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </AppLayout>
  );
}
