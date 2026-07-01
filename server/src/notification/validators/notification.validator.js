const { z } = require('zod')

const TYPES = [
  'ORDER', 'COUPON', 'RETURN', 'REVIEW',
  'ACCOUNT', 'PROMOTION', 'SYSTEM', 'WISHLIST',
  'GIFTCARD', 'ADMIN',
]

const ENTITY_TYPES = [
  'order', 'coupon', 'return', 'review',
  'giftcard', 'user', 'product', 'announcement',
]

const createNotificationSchema = z.object({
  userId: z.string().min(1, 'userId is required').max(50),
  type: z.enum(TYPES, { message: `Type must be one of: ${TYPES.join(', ')}` }),
  title: z.string().min(1, 'Title is required').max(200),
  message: z.string().max(5000).optional(),
  entityType: z.enum(ENTITY_TYPES).optional(),
  entityId: z.string().max(50).optional(),
  icon: z.string().max(50).optional(),
  link: z.string().max(500).optional(),
})

const listNotificationsSchema = z.object({
  page: z.coerce.number().int().positive().max(1000).optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
})

const markReadSchema = z.object({
  id: z.string().min(1, 'Notification id is required').max(50),
})

module.exports = {
  createNotificationSchema,
  listNotificationsSchema,
  markReadSchema,
  NOTIFICATION_TYPES: TYPES,
  ENTITY_TYPES,
}
