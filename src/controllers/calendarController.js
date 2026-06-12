const Event = require('../models/Event');
const ics = require('ics');

// Helper to format Date for Google Calendar URL (YYYYMMDDTHHmmssZ)
const formatDateForGoogle = (date) => {
  return date.toISOString().replace(/-|:|\.\d\d\d/g, '');
};

// @desc    Get Google Calendar web link
// @route   GET /api/calendar/link/:eventId
// @access  Public
const getCalendarLink = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const startDate = new Date(event.date);
    // Assume event lasts 2 hours for now
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    const formattedStart = formatDateForGoogle(startDate);
    const formattedEnd = formatDateForGoogle(endDate);

    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    const params = new URLSearchParams({
      text: event.title,
      dates: `${formattedStart}/${formattedEnd}`,
      details: event.description,
      location: event.location
    });

    const googleCalendarUrl = `${baseUrl}&${params.toString()}`;

    res.status(200).json({ link: googleCalendarUrl });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download ICS file for an event
// @route   GET /api/calendar/ics/:eventId
// @access  Public
const getIcsFile = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const startDate = new Date(event.date);
    // Assume event lasts 2 hours
    const duration = { hours: 2, minutes: 0 };

    const icsEvent = {
      start: [
        startDate.getUTCFullYear(),
        startDate.getUTCMonth() + 1,
        startDate.getUTCDate(),
        startDate.getUTCHours(),
        startDate.getUTCMinutes()
      ],
      duration: duration,
      title: event.title,
      description: event.description,
      location: event.location,
      status: 'CONFIRMED',
      busyStatus: 'BUSY'
    };

    ics.createEvent(icsEvent, (error, value) => {
      if (error) {
        return res.status(500).json({ message: 'Failed to generate ICS file' });
      }

      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics"`);
      res.send(value);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCalendarLink,
  getIcsFile
};
