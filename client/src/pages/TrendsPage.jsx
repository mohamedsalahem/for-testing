import { useState, useEffect } from 'react'
import { getTrends } from '../api/trends'
import LazyImage from '../components/LazyImage'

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

  if (loading) return <div className="loading">Loading trends...</div>
  if (error) return <div className="error">Failed to load trends.</div>

  return (
    <div className="home_focus tendance_home">
      <div className="home_title">Trends</div>
      <div className="home_carousel">
        <div className="carousel">
          {trends.map((trend) => (
            <div key={trend.id} style={{ textAlign: 'center' }}>
              <a href={`/trends/${trend.id}`}>
                <LazyImage
                  src={trend.image}
                  alt={trend.title}
                  width="313"
                  height="400"
                />
              </a>
              <div className="home_tendance_text dark">
                <div className="home_tendance_text_subtitle">{trend.title}</div>
                {trend.subtitle && <div>{trend.subtitle}</div>}
                <div className="home_tendance_buttons">
                  <div>
                    <a href={`/trends/${trend.id}`}>Shop <i className="icon-flecheDroite"></i></a>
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
