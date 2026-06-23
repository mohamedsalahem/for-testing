import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getTrendById } from '../api/trends'
import LazyImage from '../components/LazyImage'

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

  if (loading) return <div className="loading">Loading trend...</div>
  if (error) return <div className="error">Failed to load trend.</div>
  if (!trend) return <div className="error">Trend not found.</div>

  return (
    <div className="home_focus tendance_home" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      {trend.image && (
        <LazyImage src={trend.image} alt={trend.title} width="800" height="500" style={{ width: '100%', height: 'auto' }} />
      )}
      <h1>{trend.title}</h1>
      {trend.subtitle && <p style={{ fontSize: '1.1rem', color: '#666' }}>{trend.subtitle}</p>}
    </div>
  )
}

export default TrendDetailPage
