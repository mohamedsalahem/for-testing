function productToDTO(product) {
  const firstImage = product.ProductImage && product.ProductImage.length > 0
    ? product.ProductImage[0].url
    : null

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
    isEco: product.isEco,
    description: product.description,
    isVisible: product.isVisible,
    images: product.ProductImage ? product.ProductImage.map(img => ({
      url: img.url,
      alt: img.alt,
      sortOrder: img.sortOrder,
    })) : [],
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
