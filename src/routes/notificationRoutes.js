const express = require('express');
const router = express.Router();
const {
  getNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

// All notification routes are protected
router.use(protect);

router.get('/', getNotifications);
router.get('/unread', getUnreadNotifications);
router.patch('/read-all', markAllAsRead); // Place before /:id/read to avoid param collision
router.patch('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;
