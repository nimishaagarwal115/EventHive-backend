const express = require('express');
const router = express.Router();
const { getEventMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/:eventId', getEventMessages);
router.post('/send', sendMessage);

module.exports = router;
