function parseSizes(sizeStr) {
  if (!sizeStr) return []
  return sizeStr.split(',').map((s, i) => {
    const val = s.trim()
    if (!val) return null
    return { id: `size-${val}`, name: val, inStock: true, orderby: i }
  }).filter(Boolean)
}

function generatePhotoLabels(count) {
  const labels = []
  for (let i = 0; i < count; i++) {
    labels.push(String.fromCharCode(65 + i))
  }
  return labels
}

function productToDTO(product) {
  const images = product.ProductImage || []
  const variants = product.ProductVariant || []

  const firstImage = images.length > 0 ? images[0].url : null

  const photoLabels = generatePhotoLabels(images.length)

  const photos = {}
  images.forEach((img, idx) => {
    if (idx < 26) {
      photos['image_' + photoLabels[idx]] = img.url
    }
  })

  const dto = {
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
    variants: variants.map(v => ({
      id: v.id,
      color: v.color,
      size: v.size,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stock: v.stock,
      sku: v.sku,
      images: (v.ProductVariantImage || []).map(vi => ({
        url: vi.url,
        alt: vi.alt,
        sortOrder: vi.sortOrder,
      })),
    })),
    hasVariants: variants.length > 0,
  }

  if (variants.length > 0) {
    const colors = [...new Set(variants.map(v => v.color).filter(Boolean))]
    const sizes = [...new Set(variants.map(v => v.size).filter(Boolean))]
    dto.availableColors = colors
    dto.availableSizes = sizes
  } else {
    dto.availableColors = product.color ? [product.color] : []
    dto.availableSizes = product.size ? product.size.split(',').map(s => s.trim()).filter(Boolean) : []
  }

  return dto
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
