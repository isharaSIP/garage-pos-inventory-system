'use client';

export default function Table({
  columns = [],
  data = [],
  onRowClick,
  emptyMessage = 'No data available',
}) {
  const tableWrapperStyle = {
    width: '100%',
    overflowX: 'auto',
    borderRadius: 'var(--radius)',
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.875rem',
  };

  const thStyle = {
    padding: '14px 16px',
    textAlign: 'left',
    fontWeight: 600,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    background: 'var(--bg-tertiary)',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  };

  const tdStyle = {
    padding: '12px 16px',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border)',
  };

  const emptyStyle = {
    padding: '48px 16px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.9375rem',
  };

  return (
    <div style={tableWrapperStyle}>
      <table style={tableStyle} role="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={thStyle} role="columnheader">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={emptyStyle}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={row._id || row.id || rowIndex}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                role={onRowClick ? 'button' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                style={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  background: rowIndex % 2 === 0 ? 'transparent' : 'var(--bg-primary)',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={(e) => {
                  if (onRowClick) e.currentTarget.style.background = 'var(--bg-tertiary)';
                }}
                onMouseLeave={(e) => {
                  if (onRowClick)
                    e.currentTarget.style.background =
                      rowIndex % 2 === 0 ? 'transparent' : 'var(--bg-primary)';
                }}
              >
                {columns.map((col) => (
                  <td key={col.key} style={tdStyle}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
