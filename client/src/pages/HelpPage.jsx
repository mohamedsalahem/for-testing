import { usePage } from '../hooks/usePage'
import { safeParseCMS, buildMeta } from '../utils/cms'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'
import { CMSHelpContent } from '../components/CMSRenderer'

function HelpPage() {
  const { page, loading, error } = usePage('help')
  const data = page ? safeParseCMS(page.content) : null
  const meta = buildMeta(page, { title: 'Help & Support', description: 'Get help and support for your Family Spirit shopping experience.' })

  if (loading) return <div id="parent"><LoadingState>Loading...</LoadingState></div>
  if (error) return <div id="parent"><ErrorState message={error} /></div>

  return (
    <>
    <SEOHead title={meta.title} description={meta.description} />
    <div id="parent">
      <div className="panier_title">
        <div><h1>{page.title}</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <CMSHelpContent data={data} />
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default HelpPage