import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

function TrendsFashionRedirect() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  useEffect(() => {
    const cat = searchParams.get('category')
    navigate(cat ? `/trends?category=${cat}` : '/trends', { replace: true })
  })
  return null
}

export default TrendsFashionRedirect
