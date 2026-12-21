const express = require('express');
const router = express.Router();

const {
  getMyNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification
} = require('../controllers/notificationController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getMyNotifications);

router.put('/read-all', markAllAsRead);

router.get('/:id', getNotificationById);

router.put('/:id/read', markAsRead);

router.delete('/:id', deleteNotification);

module.exports = router;