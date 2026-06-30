import Modal from './Modal'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'Confirm', message = 'Are you sure?', confirmLabel = 'Delete', danger = true }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width={400}>
      <p style={{ color: '#475569', marginBottom: 20 }}>{message}</p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button onClick={onClose} style={btnStyle.secondary}>Cancel</button>
        <button onClick={() => { onConfirm(); onClose() }} style={{
          ...btnStyle.primary,
          backgroundColor: danger ? '#ef4444' : '#2563eb',
        }}>{confirmLabel}</button>
      </div>
    </Modal>
  )
}

const btnStyle = {
  primary: {
    padding: '8px 20px',
    border: 'none',
    borderRadius: 6,
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
  },
  secondary: {
    padding: '8px 20px',
    border: '1px solid #e2e8f0',
    borderRadius: 6,
    backgroundColor: '#fff',
    cursor: 'pointer',
    color: '#475569',
    fontSize: 13,
  },
}
