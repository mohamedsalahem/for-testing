const { z } = require('zod')

const NAME_MAX = 100
const DESC_MAX = 5000

const loginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(128),
})

const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Slug is required').max(200),
  price: z.number().positive('Price must be positive').max(999999),
  brandId: z.string().min(1).max(50),
  categoryId: z.string().min(1).max(50),
  description: z.string().max(DESC_MAX).optional(),
  compareAtPrice: z.number().positive().max(999999).optional(),
  isVisible: z.boolean().optional(),
  gender: z.string().max(20).optional(),
  isNew: z.boolean().optional(),
  isEco: z.boolean().optional(),
  stock: z.number().int().min(0).max(999999).optional().default(0),
  color: z.string().max(50).optional(),
  size: z.string().max(20).optional(),
  images: z.array(z.object({
    url: z.string().max(1000),
    publicId: z.string().max(500).optional(),
    alt: z.string().max(200).optional(),
  })).optional(),
})

const updateProductSchema = z.object({
  name: z.string().min(1).max(NAME_MAX).optional(),
  slug: z.string().min(1).max(200).optional(),
  price: z.number().positive().max(999999).optional(),
  brandId: z.string().min(1).max(50).optional(),
  categoryId: z.string().min(1).max(50).optional(),
  description: z.string().max(DESC_MAX).optional(),
  compareAtPrice: z.number().positive().max(999999).nullable().optional(),
  isVisible: z.boolean().optional(),
  gender: z.string().max(20).optional(),
  isNew: z.boolean().optional(),
  isEco: z.boolean().optional(),
  stock: z.number().int().min(0).max(999999).optional(),
  color: z.string().max(50).optional(),
  size: z.string().max(20).optional(),
  images: z.array(z.object({
    id: z.string().optional(),
    url: z.string().max(1000),
    publicId: z.string().max(500).optional(),
    alt: z.string().max(200).optional(),
    sortOrder: z.number().int().min(0).optional(),
  })).optional(),
  removedImageIds: z.array(z.string()).optional(),
  removedPublicIds: z.array(z.string()).optional(),
})

const idParamSchema = z.object({
  id: z.string().min(1).max(50),
})

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Slug is required').max(200),
  isVisible: z.boolean().optional(),
  parentId: z.string().max(50).nullable().optional(),
  imageUrl: z.string().max(500).optional(),
  iconClass: z.string().max(100).optional(),
})

const updateCategorySchema = z.object({
  name: z.string().min(1).max(NAME_MAX).optional(),
  slug: z.string().min(1).max(200).optional(),
  isVisible: z.boolean().optional(),
  parentId: z.string().max(50).nullable().optional(),
  imageUrl: z.string().max(500).optional(),
  iconClass: z.string().max(100).optional(),
})

const createBrandSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Slug is required').max(200),
  logoUrl: z.string().max(500).optional(),
  isVisible: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  heroImage: z.string().max(500).optional(),
  description: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
  link: z.string().max(500).optional(),
})

const updateBrandSchema = z.object({
  name: z.string().min(1).max(NAME_MAX).optional(),
  slug: z.string().min(1).max(200).optional(),
  logoUrl: z.string().max(500).optional(),
  isVisible: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  heroImage: z.string().max(500).optional(),
  description: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
  link: z.string().max(500).optional(),
})

const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
})

const createCouponSchema = z.object({
  code: z.string().min(1).max(50),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().positive().max(999999),
  expiresAt: z.string().optional(),
  isActive: z.boolean().optional(),
})

const updateCouponSchema = z.object({
  code: z.string().min(1).max(50).optional(),
  type: z.enum(['percentage', 'fixed']).optional(),
  value: z.number().positive().max(999999).optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
})

const createPageSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  content: z.string().min(1),
  isPublished: z.boolean().optional(),
})

const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  isPublished: z.boolean().optional(),
})

const createTrendSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
})

const updateTrendSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subtitle: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
})

const createBannerSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
  imageMobile: z.string().max(500).optional(),
  buttonText: z.string().max(100).optional(),
  buttonColor: z.string().max(20).optional(),
  link: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const updateBannerSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subtitle: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
  imageMobile: z.string().max(500).optional(),
  buttonText: z.string().max(100).optional(),
  buttonColor: z.string().max(20).optional(),
  link: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const createInfluencerSchema = z.object({
  image: z.string().max(500).optional(),
  username: z.string().max(100).optional(),
  brand: z.string().max(100).optional(),
  link: z.string().max(500).optional(),
  hasVideo: z.boolean().optional(),
})

const updateInfluencerSchema = z.object({
  image: z.string().max(500).optional(),
  username: z.string().max(100).optional(),
  brand: z.string().max(100).optional(),
  link: z.string().max(500).optional(),
  hasVideo: z.boolean().optional(),
})

const createHomeBrandSchema = z.object({
  name: z.string().min(1).max(NAME_MAX),
  image: z.string().max(500).optional(),
  link: z.string().max(500).optional(),
  groupName: z.string().max(50).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const updateHomeBrandSchema = z.object({
  name: z.string().min(1).max(NAME_MAX).optional(),
  image: z.string().max(500).optional(),
  link: z.string().max(500).optional(),
  groupName: z.string().max(50).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const updateNewArrivalBannerSchema = z.object({
  image: z.string().max(500).optional(),
  bgImage: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

const createGiftCardSchema = z.object({
  code: z.string().min(1).max(100),
  balance: z.number().positive().max(999999),
  expiresAt: z.string().optional(),
})

const updateGiftCardSchema = z.object({
  code: z.string().min(1).max(100).optional(),
  balance: z.number().positive().max(999999).optional(),
  isRedeemed: z.boolean().optional(),
  expiresAt: z.string().nullable().optional(),
})

const updateReturnStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'completed']),
})

const updateUserSchema = z.object({
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  role: z.enum(['user', 'admin']).optional(),
  isGuest: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
})

const createNotificationSchema = z.object({
  type: z.enum(['info', 'order_confirmation', 'promo']).optional().default('info'),
  title: z.string().min(1).max(200),
  message: z.string().max(5000).optional(),
  userId: z.string().max(50).nullable().optional(),
})

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().max(1000).optional().default(1),
  limit: z.coerce.number().int().positive().max(200).optional().default(20),
  search: z.string().max(200).optional(),
  status: z.string().max(50).optional(),
  sort: z.string().max(50).optional(),
  from: z.string().max(50).optional(),
  to: z.string().max(50).optional(),
})

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      const first = result.error.issues?.[0] || result.error.errors?.[0]
      return res.status(400).json({
        error: first?.message || 'Validation failed',
        code: 'VALIDATION_ERROR',
      })
    }
    req[source] = result.data
    next()
  }
}

module.exports = { validate,
  loginSchema,
  createProductSchema,
  updateProductSchema,
  idParamSchema,
  createCategorySchema,
  updateCategorySchema,
  createBrandSchema,
  updateBrandSchema,
  updateOrderStatusSchema,
  createCouponSchema,
  updateCouponSchema,
  createPageSchema,
  updatePageSchema,
  createTrendSchema,
  updateTrendSchema,
  createBannerSchema,
  updateBannerSchema,
  createInfluencerSchema,
  updateInfluencerSchema,
  createHomeBrandSchema,
  updateHomeBrandSchema,
  createGiftCardSchema,
  updateGiftCardSchema,
  updateNewArrivalBannerSchema,
  updateReturnStatusSchema,
  updateUserSchema,
  createNotificationSchema,
  paginationQuerySchema,
}
