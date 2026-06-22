const couponService = require('../../services/coupon.service')
const auditService = require('../../services/audit.service')

async function listCoupons(req, res) {
  try {
    const { page, limit } = req.query
    const result = await couponService.listCoupons(page, limit)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing coupons: ' + err.message)
    res.status(500).json({ error: 'Failed to load coupons' })
  }
}

async function createCoupon(req, res) {
  try {
    const coupon = await couponService.createCoupon(req.body)
    auditService.log(req.user?.id, 'CREATE', 'Coupon', coupon.id, { code: coupon.code }, req.ip).catch(() => {})
    res.status(201).json(coupon)
  } catch (err) {
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error creating coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to create coupon' })
  }
}

async function updateCoupon(req, res) {
  try {
    const coupon = await couponService.updateCoupon(req.params.id, req.body)
    auditService.log(req.user?.id, 'UPDATE', 'Coupon', coupon.id, { code: coupon.code }, req.ip).catch(() => {})
    res.json(coupon)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error updating coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to update coupon' })
  }
}

async function deleteCoupon(req, res) {
  try {
    const result = await couponService.deleteCoupon(req.params.id)
    auditService.log(req.user?.id, 'DELETE', 'Coupon', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error deleting coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to delete coupon' })
  }
}

module.exports = { listCoupons, createCoupon, updateCoupon, deleteCoupon }
