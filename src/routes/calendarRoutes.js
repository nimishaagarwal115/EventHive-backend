const express = require('express');
const router = express.Router();
const { getCalendarLink, getIcsFile } = require('../controllers/calendarController');

router.get('/link/:eventId', getCalendarLink);
router.get('/ics/:eventId', getIcsFile);

module.exports = router;
