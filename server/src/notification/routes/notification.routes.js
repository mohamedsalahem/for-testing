const express = require('express')
const router = express.Router()
const notificationController = require('../controllers/notification.controller')
const { authenticate } = require('../../middleware/auth')
const { validateQuery } = require('../../middleware/validate')
const { listNotificationsSchema } = require('../validators/notification.validator')

router.use(authenticate)

router.get('/', validateQuery(listNotificationsSchema), notificationController.list)
router.get('/unread-count', notificationController.getUnreadCount)
router.patch('/:id/read', notificationController.markAsRead)
router.patch('/read-all', notificationController.markAllAsRead)
router.delete('/:id', notificationController.remove)

module.exports = router
