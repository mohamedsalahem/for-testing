const _starCss = `
.starRating {
  display: inline-flex;
  gap: 2px;
  align-items: center;
}
.starRatingStar {
  cursor: default;
  font-size: 1.25rem;
  line-height: 1;
  color: #ccc;
  transition: color 0.15s;
}
.starRatingStar.filled {
  color: #f5a623;
}
.starRatingInteractive .starRatingStar {
  cursor: pointer;
}
.starRatingInteractive .starRatingStar:hover,
.starRatingInteractive .starRatingStar:hover ~ .starRatingStar {
  color: #ccc;
}
.starRatingInteractive .starRatingStar:hover {
  color: #f5a623;
}
`

function StarRating({ rating = 0, max = 5, interactive = false, onChange, size }) {
  const stars = Array.from({ length: max }, (_, i) => i + 1)

  function handleClick(value) {
    if (interactive && onChange) {
      onChange(value)
    }
  }

  function handleKeyDown(e, value) {
    if (interactive && onChange && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      onChange(value)
    }
  }

  return (
    <>
    <style>{_starCss}</style>
    <div
      className={'starRating' + (interactive ? ' starRatingInteractive' : '')}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={interactive ? 'Rating' : `${rating} out of ${max} stars`}
      style={size ? { fontSize: size } : undefined}
    >
      {stars.map(value => (
        <span
          key={value}
          className={'starRatingStar' + (value <= rating ? ' filled' : '')}
          role={interactive ? 'radio' : undefined}
          aria-checked={interactive ? value === rating : undefined}
          aria-label={interactive ? `${value} star${value !== 1 ? 's' : ''}` : undefined}
          tabIndex={interactive ? 0 : undefined}
          onClick={() => handleClick(value)}
          onKeyDown={(e) => handleKeyDown(e, value)}
        >
          {value <= rating ? '\u2605' : '\u2606'}
        </span>
      ))}
    </div>
    </>
  )
}

export default StarRating
