import { useRef, useState, useEffect } from 'react'

function LazyImage({ src, alt, className, width, height, ...props }) {
  const imgRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const el = imgRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const actualSrc = error ? '/images/trans.gif' : (inView ? src : '/images/trans.gif')

  return (
    <img
      ref={imgRef}
      src={actualSrc}
      data-src={src}
      alt={alt}
      className={`${className || ''}${loaded ? '' : ' lazy'}`}
      width={width}
      height={height}
      onLoad={() => setLoaded(true)}
      onError={() => setError(true)}
      {...props}
    />
  )
}

export default LazyImage
