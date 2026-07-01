const { z } = require('zod')

const NAME_MAX = 100
const DESC_MAX = 2000

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || []
    const first = issues[0]
      return res.status(400).json({
        error: first.message,
        code: 'VALIDATION_ERROR',
      })
    }
    req.body = result.data
    next()
  }
}

const registerSchema = z.object({
  email: z.string().email('Valid email is required').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  firstName: z.string().max(NAME_MAX).optional(),
  lastName: z.string().max(NAME_MAX).optional(),
  gender: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  surname: z.string().max(NAME_MAX).optional(),
  firstname: z.string().max(NAME_MAX).optional(),
  address1: z.string().max(500).optional(),
  securityQuestion: z.string().max(200).optional(),
  securityAnswer: z.string().min(1, 'Security answer is required').max(200).optional(),
})

const loginSchema = z.object({
  email: z.string().email('Valid email is required').max(255),
  password: z.string().min(1, 'Password is required').max(128),
})

const googleLoginSchema = z.object({
  credential: z.string().min(1, 'Google credential is required').max(10000),
})

const updateProfileSchema = z.object({
  firstName: z.string().max(NAME_MAX).optional(),
  lastName: z.string().max(NAME_MAX).optional(),
  gender: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  securityQuestion: z.string().max(200).optional(),
  securityAnswer: z.string().max(200).optional(),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(128),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

const requestPasswordResetSchema = z.object({
  email: z.string().email('Valid email is required').max(255),
})

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required').max(500),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

const verifySecurityAnswerSchema = z.object({
  email: z.string().email('Valid email is required').max(255),
  answer: z.string().min(1, 'Answer is required').max(200),
})

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(NAME_MAX),
  email: z.string().email('Valid email is required').max(255),
  subject: z.string().min(1, 'Subject is required').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
})

const addCartItemSchema = z.object({
  productId: z.string().min(1, 'productId is required').max(50),
  variantId: z.string().max(50).nullable().optional(),
  size: z.string().max(20).nullable().optional(),
  color: z.string().max(50).nullable().optional(),
  quantity: z.number().int().positive('quantity must be a positive integer').max(999).optional(),
})

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('quantity must be a positive integer').max(999),
})

const createOrderSchema = z.object({
  shippingAddress: z.string().min(5, 'Valid shipping address is required').max(500).optional(),
  shippingAddressId: z.string().max(50).optional(),
  paymentMethod: z.string().min(1, 'Payment method is required').max(50),
  shippingOption: z.string().min(1, 'Shipping option is required').max(50),
  couponCode: z.string().max(50).optional(),
  giftCardCode: z.string().max(100).optional(),
}).refine(data => data.shippingAddress || data.shippingAddressId, {
  message: 'Either shippingAddress or shippingAddressId is required',
})

const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Product slug is required').max(200),
  price: z.number().positive('Price must be positive').max(999999),
  brandId: z.string().min(1, 'brandId is required').max(50),
  categoryId: z.string().min(1, 'categoryId is required').max(50),
  description: z.string().max(DESC_MAX).optional(),
  compareAtPrice: z.number().positive().max(999999).optional(),
  isVisible: z.boolean().optional(),
  gender: z.string().max(20).optional(),
  isNew: z.boolean().optional(),
  isEco: z.boolean().optional(),
  stock: z.number().int().min(0).max(999999).optional(),
  color: z.string().max(50).optional(),
  size: z.string().max(20).optional(),
})

const updateProductSchema = z.object({
  name: z.string().min(1).max(NAME_MAX).optional(),
  slug: z.string().min(1).max(200).optional(),
  price: z.number().positive().max(999999).optional(),
  brandId: z.string().min(1).max(50).optional(),
  categoryId: z.string().min(1).max(50).optional(),
  description: z.string().max(DESC_MAX).optional(),
  compareAtPrice: z.number().positive().max(999999).optional(),
  isVisible: z.boolean().optional(),
  gender: z.string().max(20).optional(),
  isNew: z.boolean().optional(),
  isEco: z.boolean().optional(),
  stock: z.number().int().min(0).max(999999).optional(),
  color: z.string().max(50).optional(),
  size: z.string().max(20).optional(),
})

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Category slug is required').max(200),
  isVisible: z.boolean().optional(),
  parentId: z.string().max(50).nullable().optional(),
  imageUrl: z.string().max(500).optional(),
  iconClass: z.string().max(100).optional(),
})

const createBrandSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(NAME_MAX),
  slug: z.string().min(1, 'Brand slug is required').max(200),
  logoUrl: z.string().max(500).optional(),
  isVisible: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  heroImage: z.string().max(500).optional(),
  description: z.string().max(DESC_MAX).optional(),
  image: z.string().max(500).optional(),
  link: z.string().max(500).optional(),
})

const addWishlistItemSchema = z.object({
  productId: z.string().min(1, 'productId is required').max(50),
})

const updateOrderStatusSchema = z.object({
  status: z.string().min(1, 'Status is required').max(50),
})

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required').max(500),
})

const newsletterSchema = z.object({
  email: z.string().email('Valid email is required').max(255),
})

const couponValidateSchema = z.object({
  code: z.string().min(1, 'Coupon code is required').max(50),
})

const calculateCheckoutSchema = z.object({
  shippingOption: z.string().min(1, 'Shipping option is required').max(50),
  couponCode: z.string().max(50).optional(),
  giftCardCode: z.string().max(100).optional(),
})

const giftCardValidateSchema = z.object({
  code: z.string().min(1, 'Gift card code is required').max(100),
})

const createAddressSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(NAME_MAX),
  city: z.string().min(1, 'City is required').max(100),
  street: z.string().min(1, 'Street is required').max(200),
  postcode: z.string().max(20).optional(),
  phone: z.string().min(1, 'Phone is required').max(50),
  isDefault: z.boolean().optional(),
})

const updateAddressSchema = z.object({
  fullName: z.string().min(1).max(NAME_MAX).optional(),
  city: z.string().min(1).max(100).optional(),
  street: z.string().min(1).max(200).optional(),
  postcode: z.string().max(20).optional(),
  phone: z.string().min(1).max(50).optional(),
  isDefault: z.boolean().optional(),
})

const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5'),
  comment: z.string().max(DESC_MAX).optional(),
})

const updateReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5').optional(),
  comment: z.string().max(DESC_MAX).optional(),
})

const createCouponSchema = z.object({
  code: z.string().min(1, 'Coupon code is required').max(50),
  type: z.enum(['percentage', 'fixed'], { message: 'Type must be percentage or fixed' }),
  value: z.number().positive('Value must be positive').max(999999),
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
  title: z.string().min(1, 'Title is required').max(200),
  slug: z.string().min(1, 'Slug is required').max(200),
  content: z.string().min(1, 'Content is required'),
  isPublished: z.boolean().optional(),
})

const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  isPublished: z.boolean().optional(),
})

const sponsorSchema = z.object({
  senderName: z.string().min(1, 'Your name is required').max(NAME_MAX),
  friendEmail: z.string().email('A valid friend email is required').max(255),
})

const createReturnRequestSchema = z.object({
  reason: z.string().min(10, 'Please provide a reason (min 10 characters)').max(2000),
})

function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query)
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || []
      const first = issues[0]
      return res.status(400).json({
        error: first.message,
        code: 'VALIDATION_ERROR',
      })
    }
    req.query = result.data
    next()
  }
}

const listProductsSchema = z.object({
  page: z.coerce.number().int().positive('page must be positive').max(1000).optional().default(1),
  limit: z.coerce.number().int().positive('limit must be positive').max(200).optional().default(20),
  sort: z.enum(['price_asc', 'price_desc', 'name_asc', 'name_desc', 'newest', 'oldest', 'discount_desc']).optional(),
  search: z.string().max(200).optional(),
  gender: z.string().max(20).optional(),
  category: z.string().max(50).optional(),
  style: z.string().max(500).optional(),
  brand: z.string().max(50).optional(),
  minPrice: z.coerce.number().min(0).max(999999).optional(),
  maxPrice: z.coerce.number().min(0).max(999999).optional(),
  isNew: z.string().optional(),
  isEco: z.string().optional(),
  onSale: z.string().optional(),
  size: z.string().max(20).optional(),
  color: z.string().max(50).optional(),
  budget: z.enum(['inf', 'sup']).optional(),
  model: z.string().max(100).optional(),
  seller: z.string().max(50).optional(),
  country: z.string().max(50).optional(),
  collection: z.string().max(50).optional(),
  toe_shape: z.string().max(50).optional(),
  heel: z.string().max(50).optional(),
  ethical: z.string().max(50).optional(),
  trends: z.string().max(50).optional(),
  createdAfter: z.coerce.number().int().positive().optional(),
})

const listOrdersSchema = z.object({
  page: z.coerce.number().int().positive('page must be positive').max(1000).optional().default(1),
  limit: z.coerce.number().int().positive('limit must be positive').max(200).optional().default(10),
  status: z.string().max(50).optional(),
  from: z.string().max(50).optional(),
  to: z.string().max(50).optional(),
})

const listBrandsSchema = z.object({
  segment: z.string().max(50).optional(),
})

const adminListOrdersSchema = z.object({
  page: z.coerce.number().int().positive().max(1000).optional().default(1),
  limit: z.coerce.number().int().positive().max(200).optional().default(50),
})

const getTopProductsSchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
})

const listCartSchema = z.object({})

const listCategoriesSchema = z.object({})

const bulkDeleteWishlistSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, 'At least one id is required'),
})

const bulkDeleteCartSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, 'At least one id is required'),
})

const listAddressesSchema = z.object({})

module.exports = {
  validate,
  validateQuery,
  listProductsSchema,
  listOrdersSchema,
  listBrandsSchema,
  adminListOrdersSchema,
  getTopProductsSchema,
  listCartSchema,
  listCategoriesSchema,
  listAddressesSchema,
  registerSchema,
  loginSchema,
  googleLoginSchema,
  updateProfileSchema,
  changePasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  verifySecurityAnswerSchema,
  contactSchema,
  addCartItemSchema,
  updateCartItemSchema,
  createOrderSchema,
  createProductSchema,
  updateProductSchema,
  createCategorySchema,
  createBrandSchema,
  addWishlistItemSchema,
  updateOrderStatusSchema,
  refreshTokenSchema,
  newsletterSchema,
  couponValidateSchema,
  calculateCheckoutSchema,
  giftCardValidateSchema,
  createAddressSchema,
  updateAddressSchema,
  createReviewSchema,
  updateReviewSchema,
  createCouponSchema,
  updateCouponSchema,
  createPageSchema,
  updatePageSchema,
  createReturnRequestSchema,
  sponsorSchema,
  bulkDeleteWishlistSchema,
  bulkDeleteCartSchema,
}
