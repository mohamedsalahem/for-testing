import { useRef, useCallback } from 'react'

export function useCarousel() {
  const carouselRef = useRef(null)

  const scroll = useCallback((direction) => {
    const el = carouselRef.current
    if (!el) return
    const scrollAmount = el.clientWidth * 0.8
    el.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    })
  }, [])

  return { carouselRef, scroll }
}
