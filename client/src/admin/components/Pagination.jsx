export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null
  const pages = []
  const start = Math.max(1, page - 2)
  const end = Math.min(totalPages, page + 2)
  for (let i = start; i <= end; i++) pages.push(i)

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '16px 0' }}>
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} style={btnStyle(page > 1)}>Prev</button>
      {start > 1 && <span style={{ padding: '4px 8px', color: '#94a3b8' }}>...</span>}
      {pages.map(p => (
        <button key={p} onClick={() => onPageChange(p)} style={{
          ...btnStyle(true),
          backgroundColor: p === page ? '#2563eb' : '#f1f5f9',
          color: p === page ? '#fff' : '#475569',
          fontWeight: p === page ? 600 : 400,
        }}>{p}</button>
      ))}
      {end < totalPages && <span style={{ padding: '4px 8px', color: '#94a3b8' }}>...</span>}
      <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} style={btnStyle(page < totalPages)}>Next</button>
    </div>
  )
}

function btnStyle(enabled) {
  return {
    padding: '6px 12px',
    border: '1px solid #e2e8f0',
    borderRadius: 6,
    backgroundColor: '#fff',
    cursor: enabled ? 'pointer' : 'not-allowed',
    opacity: enabled ? 1 : 0.5,
    fontSize: 13,
    color: '#475569',
  }
}
