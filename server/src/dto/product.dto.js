function parseSizes(sizeStr) {
  if (!sizeStr) return []
  return sizeStr.split(',').map((s, i) => {
    const val = s.trim()
    if (!val) return null
    return { id: `size-${val}`, name: val, inStock: true, orderby: i }
  }).filter(Boolean)
}

const PHOTO_LETTERS = ['A', 'B', 'C', 'D', 'E']

function productToDTO(product) {
  const firstImage = product.ProductImage && product.ProductImage.length > 0
    ? product.ProductImage[0].url
    : null

  const images = product.ProductImage || []

  const photos = {}
  images.forEach((img, idx) => {
    if (idx < PHOTO_LETTERS.length) {
      photos['image_' + PHOTO_LETTERS[idx]] = img.url
    }
  })

  return {
    id: product.id,
    name: product.name,
    brandName: product.Brand ? product.Brand.name : null,
    brandId: product.brandId,
    brandSlug: product.Brand ? product.Brand.slug : null,
    category: product.Category ? product.Category.name.toLowerCase() : null,
    categoryId: product.categoryId,
    categorySlug: product.Category ? product.Category.slug : null,
    image: firstImage,
    imageMobile: firstImage,
    price: product.price,
    originalPrice: product.compareAtPrice || null,
    gender: product.gender || null,
    slug: product.slug,
    isNew: product.isNew,
    color: product.color || null,
    isEco: product.isEco,
    description: product.description,
    isVisible: product.isVisible,
    sizes: parseSizes(product.size),
    images: images.map(img => ({
      url: img.url,
      alt: img.alt,
      sortOrder: img.sortOrder,
    })),
    ...photos,
  }
}

function productListToDTO(products, count, page, limit) {
  return {
    products: products.map(productToDTO),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  }
}

module.exports = { productToDTO, productListToDTO }
