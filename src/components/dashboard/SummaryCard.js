import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function SummaryCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = 'var(--accent)',
}) {
  let glowColor = 'rgba(79, 70, 229, 0.12)';
  if (color === 'var(--success)') glowColor = 'rgba(22, 163, 74, 0.15)';
  else if (color === 'var(--danger)') glowColor = 'rgba(220, 38, 38, 0.15)';
  else if (color === 'var(--warning)') glowColor = 'rgba(217, 119, 6, 0.15)';
  else if (color === 'var(--info)') glowColor = 'rgba(37, 99, 235, 0.15)';
  else if (color === 'var(--text-secondary)') glowColor = 'rgba(71, 85, 105, 0.12)';

  return (
    <div className="dashboard-summary-card" style={{ '--accent-color': color, '--glow-color': glowColor }}>
      <div className="glass-glow" aria-hidden="true" />
      <div className="card-content-wrapper">
        <div className="card-main-info">
          <p className="card-title-text">{title}</p>
          <p className="card-value-text">{value}</p>
          {trend && trendValue && (
            <span
              className={`card-trend-badge ${trend === 'up' ? 'trend-up' : 'trend-down'}`}
            >
              {trend === 'up' ? <FiTrendingUp size={12} /> : <FiTrendingDown size={12} />}
              {trendValue}
            </span>
          )}
        </div>
        {Icon && (
          <div className="card-icon-container" aria-hidden="true">
            <Icon size={20} />
          </div>
        )}
      </div>

      <style>{`
        .dashboard-summary-card {
          position: relative;
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.65);
          border-top: 4px solid var(--accent-color);
          border-radius: 20px;
          padding: 24px;
          overflow: hidden;
          box-shadow: 0 4px 18px rgba(15, 23, 42, 0.03), 0 1px 3px rgba(15, 23, 42, 0.01);
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          cursor: default;
        }
        .dashboard-summary-card:hover {
          transform: translateY(-6px);
          border-color: rgba(255, 255, 255, 0.85);
          box-shadow: 0 16px 32px -10px rgba(15, 23, 42, 0.06), 0 8px 24px -4px var(--glow-color);
        }
        .glass-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.25) 0%, transparent 60%);
          pointer-events: none;
          z-index: 1;
        }
        .dashboard-summary-card:hover .glass-glow {
          background: radial-gradient(circle at bottom right, rgba(255, 255, 255, 0.2) 0%, transparent 60%),
                      radial-gradient(circle at top right, rgba(255, 255, 255, 0.3) 0%, transparent 60%);
        }
        .card-content-wrapper {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          z-index: 2;
        }
        .card-main-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .card-title-text {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 6px;
        }
        .card-value-text {
          font-size: 1.875rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.15;
          letter-spacing: -0.03em;
        }
        .card-icon-container {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(226, 232, 240, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-color);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.02);
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .dashboard-summary-card:hover .card-icon-container {
          background: var(--accent-color);
          color: #ffffff;
          border-color: var(--accent-color);
          box-shadow: 0 8px 16px -4px var(--glow-color);
          transform: rotate(8deg) scale(1.08);
        }
        .card-trend-badge {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          gap: 4px;
          margin-top: 10px;
          padding: 4px 8px;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 700;
        }
        .card-trend-badge.trend-up {
          background: var(--success-light);
          color: var(--success);
        }
        .card-trend-badge.trend-down {
          background: var(--danger-light);
          color: var(--danger);
        }
      `}</style>
    </div>
  );
}
