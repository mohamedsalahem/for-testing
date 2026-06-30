import { useRef, useState, useEffect } from 'react'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'

function LazyImage({ src, alt, className, width, height, fetchPriority, ...props }) {
  const optimizedSrc = optimizeCloudinaryUrl(src, width)
  const imgRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (fetchPriority === 'high') {
      setInView(true)
      return
    }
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
  }, [fetchPriority])

  const aspectRatio = width && height ? (height / width) * 100 : undefined

  return (
    <div
      style={
        aspectRatio && !loaded
          ? { paddingBottom: `${aspectRatio}%`, position: 'relative', overflow: 'hidden' }
          : undefined
      }
    >
      <img
        ref={imgRef}
        src={inView ? optimizedSrc : '/images/trans.gif'}
        data-src={optimizedSrc}
        alt={alt}
        className={`${className || ''}${loaded ? '' : ' lazy'}`}
        width={width}
        height={height}
        fetchPriority={fetchPriority}
        onLoad={() => setLoaded(true)}
        {...props}
      />
    </div>
  )
}

export default LazyImage
