import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sanitizeHTML } from '../utils/cms'

function CMSHeading({ children }) {
  return <h2>{children}</h2>
}

function CMSParagraph({ html }) {
  return <p dangerouslySetInnerHTML={{ __html: sanitizeHTML(html) }} />
}

function CMSHtmlBlock({ html }) {
  return <div dangerouslySetInnerHTML={{ __html: sanitizeHTML(html) }} />
}

function CMSOrderedList({ items }) {
  return <ol>{(items || []).map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: sanitizeHTML(item) }} />)}</ol>
}

function CMSSection({ section }) {
  return (
    <div>
      {section.heading && <CMSHeading>{section.heading}</CMSHeading>}
      {(section.paragraphs || []).map((p, j) => <CMSParagraph key={j} html={p} />)}
      {section.type === 'html' && <CMSHtmlBlock html={section.html} />}
      {section.type === 'orderedList' && <CMSOrderedList items={section.items} />}
    </div>
  )
}

export function CMSContent({ data }) {
  if (!data) return null
  return (
    <>
      {(data.sections || []).map((sec, i) => <CMSSection key={i} section={sec} />)}
      {data.type === 'orderedList' && <CMSOrderedList items={data.items} />}
    </>
  )
}

export function CMSHelpContent({ data }) {
  const [openSections, setOpenSections] = useState({})
  const [openItems, setOpenItems] = useState({})
  if (!data) return null
  const sections = data.sections || []
  const bottomLink = data.bottomLink

  function toggleSection(id) {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }))
    setOpenItems(prev => {
      const next = { ...prev }
      if (!openSections[id]) {
        Object.keys(next).forEach(k => { if (k.startsWith(id + '-')) delete next[k] })
      }
      return next
    })
  }

  function toggleItem(id) {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function handleSectionKey(e, id) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSection(id) }
  }

  function handleItemKey(e, id) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleItem(id) }
  }

  return (
    <>
      {sections.map((sec, i) => {
        const secId = sec.id || ('level1_' + (i + 1))
        const secOpen = !!openSections[secId]
        return (
          <div key={i} className="blocLevel1" id={secId}>
            <h2
              className={'h2level' + (secOpen ? ' over' : '')}
              onClick={() => toggleSection(secId)}
              onKeyDown={(e) => handleSectionKey(e, secId)}
              tabIndex={0}
              role="button"
              aria-expanded={secOpen}
            >
              <i className="icon-flecheDroite" style={{ transform: secOpen ? 'rotate(90deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}></i> {sec.heading}
            </h2>
            <div style={{ display: secOpen ? 'block' : 'none' }}>
              {(sec.items || []).map((item, j) => {
                const itemId = item.id || ('level2_' + (j + 1))
                const itemOpen = !!openItems[itemId]
                return (
                  <div key={j} className="blocLevel2" id={itemId} style={{ display: 'block' }}>
                    <h3
                      className={'h3level' + (itemOpen ? ' over' : '')}
                      onClick={() => toggleItem(itemId)}
                      onKeyDown={(e) => handleItemKey(e, itemId)}
                      tabIndex={0}
                      role="button"
                      aria-expanded={itemOpen}
                    >
                      <i className="icon-flecheDroite" style={{ transform: itemOpen ? 'rotate(90deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}></i> {item.heading}
                    </h3>
                    <div className="blocLevel5" style={{ display: itemOpen ? 'block' : 'none' }}>{item.content}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
      {bottomLink && (
        <div className="showHelpForm">
          <i className="icon-flecheDroite"></i>
          <Link to={bottomLink.href}>{bottomLink.text}</Link>
        </div>
      )}
    </>
  )
}

export function CMSFaqContent({ data }) {
  const [openSections, setOpenSections] = useState({})
  const [openItems, setOpenItems] = useState({})
  if (!data) return null
  const sections = data.sections || []

  function toggleItem(id) {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function handleItemKey(e, id) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleItem(id) }
  }

  return (
    <>
      {sections.map((sec, i) => {
        const secId = sec.id || ('faq_sec_' + i)
        const secOpen = !!openSections[secId]
        return (
          <div key={i} className="blocLevel1">
            <h2
              className={'h2level' + (secOpen ? ' over' : '')}
              onClick={() => setOpenSections(prev => ({ ...prev, [secId]: !prev[secId] }))}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenSections(prev => ({ ...prev, [secId]: !prev[secId] })) } }}
              tabIndex={0}
              role="button"
              aria-expanded={secOpen}
            >
              <i className="icon-flecheDroite" style={{ transform: secOpen ? 'rotate(90deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}></i> {sec.heading}
            </h2>
            <div style={{ display: secOpen ? 'block' : 'none' }}>
              {(sec.items || []).map((item, j) => {
                const itemId = item.id || ('faq_item_' + i + '_' + j)
                const itemOpen = !!openItems[itemId]
                return (
                  <div key={j} className="blocLevel2" style={{ display: 'block' }}>
                    <h3
                      className={'h3level' + (itemOpen ? ' over' : '')}
                      onClick={() => toggleItem(itemId)}
                      onKeyDown={(e) => handleItemKey(e, itemId)}
                      tabIndex={0}
                      role="button"
                      aria-expanded={itemOpen}
                    >
                      <i className="icon-flecheDroite" style={{ transform: itemOpen ? 'rotate(90deg)' : 'none', display: 'inline-block', transition: 'transform 0.2s' }}></i> {item.heading}
                    </h3>
                    <div className="blocLevel5" style={{ display: itemOpen ? 'block' : 'none' }}>{item.content}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}

export function CMSStudentContent({ data }) {
  if (!data) return null
  return (
    <>
      <p>{data.intro}</p>
      <div style={{ marginTop: '20px' }}>
        <h3>How it works:</h3>
        <ol>
          {(data.steps || []).map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </div>
      <div className="showHelpForm" style={{ marginTop: '30px' }}>
        <i className="icon-flecheDroite"></i>
        <Link to={data.ctaHref || '/register'}>{data.ctaText || 'Create your student account now'}</Link>
      </div>
    </>
  )
}

export default CMSContent