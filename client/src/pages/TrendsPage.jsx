import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getTrends } from '../api/trends'
import LazyImage from '../components/LazyImage'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

function TrendsPage() {
  const [trends, setTrends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getTrends()
      .then((data) => setTrends(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingState>Loading trends...</LoadingState>
  if (error) return <ErrorState message="Failed to load trends." />

  return (
    <div className="home_focus tendance_home">
      <SEOHead title="Fashion Trends" description="Explore the latest fashion trends in shoes, bags, and clothing." />
      <h1 className="home_title">Trends</h1>
      <div className="home_carousel">
        <div className="carousel">
          {trends.map((trend) => (
            <div key={trend.id} style={{ textAlign: 'center' }}>
              <Link to={`/trends/${trend.id}`}>
                <LazyImage
                  src={trend.image}
                  alt={trend.title}
                  width="313"
                  height="400"
                />
              </Link>
              <div className="home_tendance_text dark">
                <div className="home_tendance_text_subtitle">{trend.title}</div>
                {trend.subtitle && <div>{trend.subtitle}</div>}
                <div className="home_tendance_buttons">
                  <div>
                    <Link to={`/trends/${trend.id}`}>Shop <i className="icon-flecheDroite"></i></Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TrendsPage
