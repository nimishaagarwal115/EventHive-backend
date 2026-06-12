const express = require('express');
const router = express.Router();
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getNearbyEvents,
  getEventLocation,
  completeEvent
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(getEvents)
  .post(protect, createEvent);

router.get('/nearby', getNearbyEvents);
router.get('/location/:id', getEventLocation);
router.patch('/:id/complete', protect, completeEvent);

router.route('/:id')
  .get(getEventById)
  .put(protect, updateEvent)
  .delete(protect, deleteEvent);

module.exports = router;
