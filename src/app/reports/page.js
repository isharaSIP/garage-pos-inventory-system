'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import AppLayout from '@/components/layout/AppLayout';
import SummaryCard from '@/components/dashboard/SummaryCard';
import Badge from '@/components/ui/Badge';
import {
  FiTrendingUp,
  FiPackage,
  FiInbox,
  FiShoppingBag,
} from 'react-icons/fi';
import { TbCoins } from 'react-icons/tb';

// Dynamically import Recharts to bypass SSR "window is not defined" build failures
const ResponsiveContainer = dynamic(
  () => import('recharts').then((mod) => mod.ResponsiveContainer),
  { ssr: false }
);
const AreaChart = dynamic(
  () => import('recharts').then((mod) => mod.AreaChart),
  { ssr: false }
);
const Area = dynamic(
  () => import('recharts').then((mod) => mod.Area),
  { ssr: false }
);
const BarChart = dynamic(
  () => import('recharts').then((mod) => mod.BarChart),
  { ssr: false }
);
const Bar = dynamic(
  () => import('recharts').then((mod) => mod.Bar),
  { ssr: false }
);
const XAxis = dynamic(
  () => import('recharts').then((mod) => mod.XAxis),
  { ssr: false }
);
const YAxis = dynamic(
  () => import('recharts').then((mod) => mod.YAxis),
  { ssr: false }
);
const CartesianGrid = dynamic(
  () => import('recharts').then((mod) => mod.CartesianGrid),
  { ssr: false }
);
const Tooltip = dynamic(
  () => import('recharts').then((mod) => mod.Tooltip),
  { ssr: false }
);
const Legend = dynamic(
  () => import('recharts').then((mod) => mod.Legend),
  { ssr: false }
);

export default function ReportsPage() {
  const [period, setPeriod] = useState('month'); // 'week', 'month', 'year'
  const [salesYear, setSalesYear] = useState(new Date().getFullYear());
  const [salesMonth, setSalesMonth] = useState(new Date().getMonth() + 1);

  // Reports data states
  const [bestSellers, setBestSellers] = useState([]);
  const [monthlySales, setMonthlySales] = useState({ dailySales: [], totalAmount: 0, totalCount: 0, totalProfit: 0 });
  const [stockStatus, setStockStatus] = useState({ categories: [], totalInventoryValue: 0, totalInventoryProfit: 0, totalParts: 0, totalStock: 0 });
  
  const [loadingSales, setLoadingSales] = useState(true);
  const [loadingBest, setLoadingBest] = useState(true);
  const [loadingStock, setLoadingStock] = useState(true);

  // Load Monthly Sales
  const loadMonthlySales = useCallback(async () => {
    setLoadingSales(true);
    try {
      const res = await fetch(`/api/reports/monthly-sales?year=${salesYear}&month=${salesMonth}`);
      if (res.ok) {
        const data = await res.json();
        setMonthlySales(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSales(false);
    }
  }, [salesYear, salesMonth]);

  // Load Best Sellers
  const loadBestSellers = useCallback(async () => {
    setLoadingBest(true);
    try {
      const res = await fetch(`/api/reports/best-sellers?period=${period}`);
      if (res.ok) {
        const data = await res.json();
        setBestSellers(data.bestSellers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBest(false);
    }
  }, [period]);

  // Load Stock Status Valuation
  const loadStockStatus = useCallback(async () => {
    setLoadingStock(true);
    try {
      const res = await fetch('/api/reports/stock-status');
      if (res.ok) {
        const data = await res.json();
        setStockStatus(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStock(false);
    }
  }, []);

  useEffect(() => {
    loadMonthlySales();
  }, [loadMonthlySales]);

  useEffect(() => {
    loadBestSellers();
  }, [loadBestSellers]);

  useEffect(() => {
    loadStockStatus();
  }, [loadStockStatus]);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(val || 0);

  // Month Names array
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Custom Recharts styling components
  const chartCardStyle = {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '24px',
    boxShadow: 'var(--shadow)',
    marginBottom: '24px',
  };

  const chartHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  };

  const selectStyle = {
    background: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 12px',
    outline: 'none',
    fontSize: '0.8125rem',
  };

  return (
    <AppLayout
      title="Business Reports & Analytics"
      subtitle="Examine monthly profit margins, top selling components, and total inventory value."
      adminOnly={true}
    >
      {/* Key Metric Overview Cards */}
      <div className="summary-cards" style={{ marginBottom: '24px' }}>
        <SummaryCard
          title="Period Sales Revenue"
          value={loadingSales ? '...' : formatCurrency(monthlySales.totalAmount)}
          icon={TbCoins}
          color="var(--success)"
        />
        <SummaryCard
          title="Total Profit"
          value={loadingSales ? '...' : formatCurrency(monthlySales.totalProfit)}
          icon={TbCoins}
          color="#10b981"
          trend={monthlySales.totalAmount > 0 ? 'up' : undefined}
          trendValue={
            monthlySales.totalAmount > 0
              ? `${Math.round(((monthlySales.totalProfit || 0) / monthlySales.totalAmount) * 100)}% Margin`
              : undefined
          }
        />
        <SummaryCard
          title="Period Invoices Count"
          value={loadingSales ? '...' : monthlySales.totalCount}
          icon={FiTrendingUp}
          color="var(--accent)"
        />
        <SummaryCard
          title="Total Inventory Valuation"
          value={loadingStock ? '...' : formatCurrency(stockStatus.totalInventoryValue)}
          icon={FiPackage}
          color="var(--info)"
        />
        <SummaryCard
          title="Warehouse Stock Items"
          value={loadingStock ? '...' : stockStatus.totalStock}
          icon={FiInbox}
          color="var(--warning)"
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '24px',
        }}
      >
        {/* Left Column: Charts */}
        <div style={{ minWidth: 0 }}>
          {/* Monthly Sales Revenue Area Chart */}
          <div style={chartCardStyle}>
            <div style={chartHeaderStyle}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Daily Revenue Breakdown
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Sales trend for {months[salesMonth - 1]} {salesYear}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={salesMonth}
                  onChange={(e) => setSalesMonth(parseInt(e.target.value))}
                  style={selectStyle}
                  aria-label="Filter by month"
                >
                  {months.map((m, index) => (
                    <option key={index} value={index + 1}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={salesYear}
                  onChange={(e) => setSalesYear(parseInt(e.target.value))}
                  style={selectStyle}
                  aria-label="Filter by year"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                </select>
              </div>
            </div>

            {loadingSales ? (
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Loading sales data...
              </div>
            ) : monthlySales.dailySales.length === 0 ? (
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No sales recorded in this period.
              </div>
            ) : (
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={monthlySales.dailySales}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                    <XAxis
                      dataKey="date"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickFormatter={(str) => str.split('-')[2]}
                    />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(value, name) => [
                        `LKR ${Number(value).toLocaleString()}`,
                        name === 'totalAmount' ? 'Revenue' : name === 'totalProfit' ? 'Profit' : name,
                      ]}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="totalAmount"
                      name="Revenue"
                      stroke="var(--accent)"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                    <Area
                      type="monotone"
                      dataKey="totalProfit"
                      name="Profit"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorProfit)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Best Selling Parts Bar Chart */}
          <div style={chartCardStyle}>
            <div style={chartHeaderStyle}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Best Selling Parts
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Top parts by volume sold
                </span>
              </div>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                style={selectStyle}
                aria-label="Filter period"
              >
                <option value="week">Past Week</option>
                <option value="month">Past Month</option>
                <option value="year">Past Year</option>
              </select>
            </div>

            {loadingBest ? (
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Loading products data...
              </div>
            ) : bestSellers.length === 0 ? (
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No products sold in this period.
              </div>
            ) : (
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bestSellers}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                    <XAxis
                      dataKey="partName"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickFormatter={(str) => (str.length > 12 ? str.substring(0, 10) + '..' : str)}
                    />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(value, name) => [
                        name === 'totalRevenue' ? `LKR ${value}` : value,
                        name === 'totalRevenue' ? 'Revenue' : 'Quantity Sold'
                      ]}
                    />
                    <Bar dataKey="totalQuantitySold" fill="var(--accent)" radius={[4, 4, 0, 0]} name="Qty Sold" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Inventory Categories breakdown table */}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '24px',
              boxShadow: 'var(--shadow)',
              height: 'calc(100% - 24px)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Category Valuations
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Distribution of warehouse stock and worth
              </span>
            </div>

            {loadingStock ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Analyzing warehouse data...
              </div>
            ) : stockStatus.categories.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No parts in inventory.
              </div>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {stockStatus.categories.map((cat, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '14px 16px',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                          {cat.category || 'Unclassified'}
                        </span>
                        <Badge variant="accent">{cat.totalParts} Types</Badge>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <span>Total Items: <strong>{cat.totalStock}</strong></span>
                        <span>Worth: <strong style={{ color: 'var(--success)' }}>{formatCurrency(cat.categoryInventoryValue)}</strong></span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        <span>Est. Profit:</span>
                        <strong style={{ color: '#10b981' }}>{formatCurrency(cat.categoryInventoryProfit)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 992px) {
          main > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </AppLayout>
  );
}
