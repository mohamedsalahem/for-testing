function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  function getVisiblePages() {
    const visible = []
    const maxVisible = 5
    let start = Math.max(1, page - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }
    for (let i = start; i <= end; i++) {
      visible.push(i)
    }
    return { start, end, visible }
  }

  const { start, end, visible } = getVisiblePages()

  function renderPage(p) {
    if (p === page) {
      return <span key={p} className="dis_current_page">{p}</span>
    }
    return (
      <a key={p} href="#rst" className="bordure" onClick={(e) => { e.preventDefault(); onPageChange(p); }}>
        {p}
      </a>
    )
  }

  return (
    <div id="adv_pagination">
      <br className="fin-div" />
      <div className="numPage2" id="numPage2">
        {page > 1 && (
          <a href="#rst" className="bordure" rel="prev" onClick={(e) => { e.preventDefault(); onPageChange(page - 1); }}>
            <i className="icon-flecheGauche"></i>&nbsp;<span>Previous</span>
          </a>
        )}
        {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, start - 1).map(renderPage)}
        {start > 2 && <span className="dis_ellipsis">...</span>}
        {visible.map(renderPage)}
        {end < totalPages - 1 && <span className="dis_ellipsis">...</span>}
        {end < totalPages && Array.from({ length: totalPages }, (_, i) => i + 1).slice(end).map(renderPage)}
        {page < totalPages && (
          <a href="#rst" className="bordure" rel="next" onClick={(e) => { e.preventDefault(); onPageChange(page + 1); }}>
            <i className="icon-livraisonGratuite"></i>&nbsp;<span>Next</span>
          </a>
        )}
      </div>
    </div>
  )
}

export default Pagination
