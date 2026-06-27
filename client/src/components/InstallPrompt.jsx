import { useState, useEffect } from 'react'

function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowPrompt(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const result = await deferredPrompt.userChoice
    if (result.outcome === 'accepted') {
      console.log('PWA installed')
    }
    setDeferredPrompt(null)
    setShowPrompt(false)
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    setDeferredPrompt(null)
  }

  if (!showPrompt) return null

  return (
    <div style={{
      position: 'fixed',
      bottom: 16,
      left: 16,
      right: 16,
      maxWidth: 400,
      margin: '0 auto',
      background: '#fff',
      border: '1px solid #ddd',
      borderRadius: 8,
      padding: '12px 16px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    }}>
      <img src="/pwa-icons/icon-192x192.png" alt="" width="48" height="48" style={{ borderRadius: 8 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '0.95em' }}>Install Family Spirit</div>
        <div style={{ fontSize: '0.85em', color: '#666' }}>Add to your home screen for faster shopping</div>
      </div>
      <button
        onClick={handleInstall}
        style={{
          background: '#ff6255',
          color: '#fff',
          border: 'none',
          borderRadius: 4,
          padding: '8px 16px',
          fontWeight: 600,
          cursor: 'pointer',
          fontSize: '0.9em',
        }}
      >
        Install
      </button>
      <button
        onClick={handleDismiss}
        style={{
          background: 'none',
          border: 'none',
          color: '#999',
          cursor: 'pointer',
          fontSize: '1.2em',
          padding: 4,
        }}
        aria-label="Dismiss install prompt"
      >
        &times;
      </button>
    </div>
  )
}

export default InstallPrompt
