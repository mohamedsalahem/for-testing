const prisma = require('../db/prisma')
const crypto = require('crypto')

async function log(userId, action, entity, entityId, metadata = null, ip = null) {
  const id = `audit-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`
  return prisma.auditLog.create({
    data: {
      id,
      userId,
      action,
      entity,
      entityId,
      metadata: metadata ? JSON.stringify(metadata) : null,
      ip,
    },
  })
}

async function getLogs({ page = 1, limit = 50, entity, entityId, userId } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const where = {}
  if (entity) where.entity = entity
  if (entityId) where.entityId = entityId
  if (userId) where.userId = userId

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ])
  return { logs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

module.exports = { log, getLogs }
