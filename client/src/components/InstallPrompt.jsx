import { useState, useEffect, useRef, useCallback } from 'react'

function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const promptRef = useRef(null)
  const prevFocusRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowPrompt(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  useEffect(() => {
    if (showPrompt) {
      prevFocusRef.current = document.activeElement
      const installBtn = promptRef.current?.querySelector('button:not([aria-label])')
      if (installBtn) setTimeout(() => installBtn.focus(), 50)
    } else if (prevFocusRef.current && prevFocusRef.current.focus) {
      prevFocusRef.current.focus()
    }
  }, [showPrompt])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setShowPrompt(false)
  }

  const handleDismiss = useCallback(() => {
    setShowPrompt(false)
    setDeferredPrompt(null)
  }, [])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') handleDismiss()
    if (e.key === 'Tab' && promptRef.current) {
      const buttons = promptRef.current.querySelectorAll('button')
      if (buttons.length < 2) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }, [handleDismiss])

  if (!showPrompt) return null

  return (
    <div
      ref={promptRef}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-label="Install application"
      aria-describedby="install-desc"
      style={{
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
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
      <img src="/pwa-icons/icon-192x192.png" alt="" width="48" height="48" style={{ borderRadius: 8 }} />
      <div style={{ flex: 1 }}>
        <div id="install-title" style={{ fontWeight: 600, fontSize: '0.95em' }}>Install Family Spirit</div>
        <div id="install-desc" style={{ fontSize: '0.85em', color: '#666' }}>Add to your home screen for faster shopping</div>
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
