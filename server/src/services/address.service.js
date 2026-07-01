const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function getAddresses(userId) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: { isDefault: 'desc' },
  })
}

async function createAddress(userId, data) {
  if (!data.fullName || !data.city || !data.street || !data.phone) {
    throw new AppError('fullName, city, street, and phone are required', 400)
  }

  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    })
  }

  const id = `addr-${crypto.randomUUID().slice(0, 8)}`
  return prisma.address.create({
    data: {
      id,
      userId,
      fullName: data.fullName.trim(),
      city: data.city.trim(),
      street: data.street.trim(),
      postcode: data.postcode ? data.postcode.trim() : '',
      phone: data.phone.trim(),
      isDefault: data.isDefault || false,
    },
  })
}

async function updateAddress(userId, addressId, data) {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  })
  if (!existing) {
    throw new AppError('Address not found', 404)
  }

  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    })
  }

  return prisma.address.update({
    where: { id: addressId },
    data: {
      fullName: data.fullName !== undefined ? data.fullName.trim() : undefined,
      city: data.city !== undefined ? data.city.trim() : undefined,
      street: data.street !== undefined ? data.street.trim() : undefined,
      postcode: data.postcode !== undefined ? data.postcode.trim() : undefined,
      phone: data.phone !== undefined ? data.phone.trim() : undefined,
      isDefault: data.isDefault !== undefined ? data.isDefault : undefined,
    },
  })
}

async function deleteAddress(userId, addressId) {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  })
  if (!existing) {
    throw new AppError('Address not found', 404)
  }

  await prisma.address.delete({ where: { id: addressId } })
  return { message: 'Address deleted' }
}

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress }
