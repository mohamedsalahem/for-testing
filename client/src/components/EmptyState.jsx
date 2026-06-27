import { Link } from 'react-router-dom'

function EmptyState({ title, message, actionLabel, actionLink, onAction }) {
  return (
    <div id="emptyCart">
      <div className="panier_title">{title || 'Nothing here'}</div>
      {message && <p>{message}</p>}
      <div>
        {onAction ? (
          <button className="btn btn-small btn-noir" type="button" onClick={onAction}>
            <i className="icon-flecheGauche"></i>{actionLabel || 'Continue'}
          </button>
        ) : actionLink ? (
          <Link className="btn btn-small btn-noir" to={actionLink}>
            <i className="icon-flecheGauche"></i>{actionLabel || 'Continue'}
          </Link>
        ) : null}
      </div>
    </div>
  )
}

export default EmptyState
