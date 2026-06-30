export default function DataTable({ columns, data, onRowClick, onAction, loading, emptyMessage = 'No data found' }) {
  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Loading...</div>
  }
  if (!data || data.length === 0) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>{emptyMessage}</div>
  }
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={styles.table}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{ ...styles.th, width: col.width, textAlign: col.align || 'left' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={row.id || row._id || idx}
              style={styles.tr}
              onClick={() => onRowClick?.(row)}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
            >
              {columns.map(col => (
                <td key={col.key} style={{ ...styles.td, textAlign: col.align || 'left' }}>
                  {col.render ? col.render(row) : row[col.key] ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 14,
  },
  th: {
    textAlign: 'left',
    padding: '10px 14px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    fontWeight: 600,
    borderBottom: '2px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  tr: {
    cursor: 'pointer',
    transition: 'background-color 0.1s',
  },
  td: {
    padding: '10px 14px',
    borderBottom: '1px solid #f1f5f9',
    color: '#334155',
  },
}
