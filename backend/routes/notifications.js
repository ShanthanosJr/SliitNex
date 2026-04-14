const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/', notificationController.getNotifications);
router.patch('/mark-read', notificationController.markAllAsRead);
router.patch('/:id/mark-read', notificationController.markAsRead);
router.delete('/', notificationController.clearAllNotifications);
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
