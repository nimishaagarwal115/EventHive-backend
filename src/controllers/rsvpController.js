const Rsvp = require('../models/Rsvp');
const Event = require('../models/Event');
const gamificationService = require('../services/gamificationService');

// @desc    RSVP to an event
// @route   POST /api/events/:id/rsvp
// @access  Private
const rsvpToEvent = async (req, res) => {
  try {
    const { status } = req.body;
    const eventId = req.params.id;
    const userId = req.user.id;

    // Validate status
    if (!['Going', 'Maybe', 'Not Going'].includes(status)) {
      return res.status(400).json({ message: 'Invalid RSVP status. Must be Going, Maybe, or Not Going.' });
    }

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Fetch existing RSVP
    const existingRsvp = await Rsvp.findOne({ eventId, userId });

    // Upsert the RSVP (Update if exists, Create if not)
    const rsvp = await Rsvp.findOneAndUpdate(
      { eventId, userId },
      { eventId, userId, status },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Award points only if the status changed or it's new
    if (!existingRsvp || existingRsvp.status !== status) {
      if (status === 'Going') {
        await gamificationService.awardPoints(userId, 10);
      } else if (status === 'Maybe') {
        await gamificationService.awardPoints(userId, 5);
      }
    }

    res.status(200).json(rsvp);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all attendees and counts for an event
// @route   GET /api/events/:id/attendees
// @access  Public
const getEventAttendees = async (req, res) => {
  try {
    const eventId = req.params.id;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Fetch all RSVPs for this event and populate user data
    const rsvps = await Rsvp.find({ eventId }).populate('userId', 'name profilePic');

    // Aggregate counts and formats
    let totalGoing = 0;
    let totalMaybe = 0;
    let totalNotGoing = 0;

    const attendeeList = rsvps.map((rsvp) => {
      if (rsvp.status === 'Going') totalGoing++;
      if (rsvp.status === 'Maybe') totalMaybe++;
      if (rsvp.status === 'Not Going') totalNotGoing++;

      return {
        user: rsvp.userId, // This is populated
        status: rsvp.status
      };
    });

    res.status(200).json({
      attendeeList,
      totalGoing,
      totalMaybe,
      totalNotGoing
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all RSVPs for the logged in user
// @route   GET /api/users/me/rsvps
// @access  Private
const getUserRsvps = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all user's RSVPs and populate the event data
    const rsvps = await Rsvp.find({ userId }).populate('eventId', 'title location date category');

    res.status(200).json(rsvps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  rsvpToEvent,
  getEventAttendees,
  getUserRsvps
};
