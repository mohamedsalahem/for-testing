function ErrorState({ message, onRetry }) {
  return (
    <div>
      <div className="error">{message || 'Something went wrong.'}</div>
      {onRetry && (
        <button className="btn btn-noir" onClick={onRetry} style={{ marginTop: '0.5rem' }}>
          Try again
        </button>
      )}
    </div>
  )
}

export default ErrorState
