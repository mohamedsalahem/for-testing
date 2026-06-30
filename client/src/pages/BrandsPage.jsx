import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllBrands, getBrandsBySegment } from '../api/brands'
import { getCategories } from '../api/categories'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

const LETTERS = ['0-9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']

function getFirstLetter(name) {
  const c = name.charAt(0).toUpperCase()
  if (/[A-Z]/.test(c)) return c
  return '0-9'
}

function groupBrands(brands) {
  const groups = {}
  for (const b of brands) {
    const letter = getFirstLetter(b.name)
    if (!groups[letter]) groups[letter] = []
    groups[letter].push(b)
  }
  return groups
}

export default function BrandsPage() {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [segment, setSegment] = useState('')
  const [segmentOptions, setSegmentOptions] = useState([])

  useEffect(() => {
    getCategories().then(cats => {
      const options = cats.filter(c => c.isVisible !== false).map(c => ({
        value: c.id,
        label: c.name + ' brands',
      }))
      setSegmentOptions(options)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const fetch = segment ? getBrandsBySegment(segment) : getAllBrands()
    fetch.then(data => {
      setBrands(data)
      setLoading(false)
    }).catch(err => {
      setError(err.message)
      setLoading(false)
    })
  }, [segment])

  const groups = groupBrands(brands)
  const totalCount = brands.length

  if (loading) return <LoadingState>Loading brands...</LoadingState>
  if (error) return <ErrorState message={error} />

  return (
    <>
      <SEOHead title="All Brands" description="Browse all brands available at Family Spirit. Shop top fashion brands." />
      <div id="contentTopMarquesNouveautes">
        <h1>Our brands from A to Z ({totalCount})</h1>
      </div>
      <div id="content">
        <div className="contentMarques">
          <div className="AlertBrandNews">
            <div>New arrivals from </div>
            <Link to="/news_brands">
              Keep up to date with the latest news of your favourite brands Click here
            </Link>
          </div>
          <div className="brandsStickyNav">
            <div className="brandLetterAnchorLink">
              {LETTERS.map(l => (
                <a key={l} href={`#${l}`}><span>{l}</span></a>
              ))}
            </div>
            <div className="marquesAlpha">
              <select value={segment} onChange={e => setSegment(e.target.value)}>
                <option value="">View all brands ({totalCount})</option>
                {segmentOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
          {LETTERS.map(letter => {
            const letterBrands = groups[letter]
            if (!letterBrands) return null
            return (
              <div key={letter}>
                <br />
                <div style={{ height: '100px' }} id={letter}></div>
                <div className="brandRow">
                  <div className="marques_lettre">{letter}</div>
                  <div className="brandLinks">
                    {letterBrands.map(b => (
                      <Link key={b.id} to={`/brands/${b.slug}`}>
                        {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}