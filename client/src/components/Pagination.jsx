function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i)
  }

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

  return (
    <div className="numPage2" id="numPage2">
      {page > 1 && (
        <span
          className="bordure"
          rel="prev"
          onClick={() => onPageChange(page - 1)}
          style={{ cursor: 'pointer', marginRight: 4 }}
        >
          <i className="icon-flecheGauche"></i>&nbsp;<span>Previous</span>
        </span>
      )}
      {pages.slice(0, start - 1).map((p) => (
        <span
          key={p}
          className={p === page ? 'dis_current_page' : 'bordure'}
          onClick={() => onPageChange(p)}
          style={{ cursor: 'pointer', marginRight: 4 }}
        >
          {p}
        </span>
      ))}
      {start > 2 && <span className="dis_ellipsis" style={{ marginRight: 4 }}>...</span>}
      {visible.map((p) => (
        <span
          key={p}
          className={p === page ? 'dis_current_page' : 'bordure'}
          onClick={() => onPageChange(p)}
          style={{ cursor: 'pointer', marginRight: 4 }}
        >
          {p}
        </span>
      ))}
      {end < totalPages - 1 && <span className="dis_ellipsis" style={{ marginRight: 4 }}>...</span>}
      {end < totalPages && pages.slice(end).map((p) => (
        <span
          key={p}
          className={p === page ? 'dis_current_page' : 'bordure'}
          onClick={() => onPageChange(p)}
          style={{ cursor: 'pointer', marginRight: 4 }}
        >
          {p}
        </span>
      ))}
      {page < totalPages && (
        <span
          className="bordure"
          rel="next"
          onClick={() => onPageChange(page + 1)}
          style={{ cursor: 'pointer' }}
        >
          <i className="icon-livraisonGratuite"></i>&nbsp;<span>Next</span>
        </span>
      )}
    </div>
  )
}

export default Pagination
