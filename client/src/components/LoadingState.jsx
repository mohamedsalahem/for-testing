function LoadingState({ children, className }) {
  return <div className={className || 'loading'}>{children || 'Loading...'}</div>
}

export default LoadingState
