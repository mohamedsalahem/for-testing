import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getTrendById } from '../api/trends'
import LazyImage from '../components/LazyImage'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

function TrendDetailPage() {
  const { id } = useParams()
  const [trend, setTrend] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getTrendById(id)
      .then((data) => setTrend(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingState>Loading trend...</LoadingState>
  if (error) return <ErrorState message="Failed to load trend." />
  if (!trend) return <ErrorState message="Trend not found." />

  return (
    <>
    <SEOHead title={trend.title || 'Trend'} description={trend.subtitle || trend.title || ''} image={trend.image} />
    <div className="home_focus tendance_home" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      {trend.image && (
        <LazyImage src={trend.image} alt={trend.title} width="800" height="500" style={{ width: '100%', height: 'auto' }} />
      )}
      <h1>{trend.title}</h1>
      {trend.subtitle && <p style={{ fontSize: '1.1rem', color: '#666' }}>{trend.subtitle}</p>}
    </div>
    </>
  )
}

export default TrendDetailPage
