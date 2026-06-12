const express = require('express');
const router = express.Router();
const { rsvpToEvent, getEventAttendees, getUserRsvps } = require('../controllers/rsvpController');
const { protect } = require('../middleware/authMiddleware');

// Mount routes for /api/events/:id/...
router.post('/events/:id/rsvp', protect, rsvpToEvent);
router.get('/events/:id/attendees', getEventAttendees);

// Mount route for /api/users/me/rsvps
router.get('/users/me/rsvps', protect, getUserRsvps);

module.exports = router;
