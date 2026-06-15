import { Link } from 'react-router-dom'
import LazyImage from './LazyImage'

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} aria-label={`${product.brandName} ${product.name}`}>
        <picture>
          <source media="(max-width:699px)" srcSet={product.imageMobile || product.image} />
          <LazyImage
            src={product.image}
            alt={`${product.brandName} ${product.name}`}
            width="350"
            height="350"
          />
        </picture>
      </Link>
      <Link to={`/products/${product.id}`} className="carousel_info brand">
        {product.brandName}
      </Link>
      <Link to={`/products/${product.id}`} className="carousel_info">
        {product.name}
      </Link>
      <Link to={`/products/${product.id}`} className="carousel_info prix">
        <span>USD/${product.price.toFixed(2)}</span>
      </Link>
    </div>
  )
}

export default ProductCard
