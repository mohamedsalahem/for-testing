export default function StatCard({ label, value, sub, color = '#2563eb' }) {
  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: 10,
      padding: '20px 24px',
      borderLeft: `4px solid ${color}`,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      flex: 1,
      minWidth: 180,
    }}>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{value ?? '-'}</div>
      {sub && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}
