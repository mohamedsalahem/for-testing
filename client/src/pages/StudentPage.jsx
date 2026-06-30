import { usePage } from '../hooks/usePage'
import { safeParseCMS, buildMeta } from '../utils/cms'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'
import { CMSStudentContent } from '../components/CMSRenderer'

function StudentPage() {
  const { page, loading, error } = usePage('student')
  const data = page ? safeParseCMS(page.content) : null
  const meta = buildMeta(page, { title: 'Student Discount', description: 'Get 20% off as a student. Register for your student discount at Family Spirit.' })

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
            <CMSStudentContent data={data} />
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default StudentPage