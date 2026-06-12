const Event = require('../models/Event');
const gamificationService = require('../services/gamificationService');
const Notification = require('../models/Notification');

// @desc    Create a new event
// @route   POST /api/events
// @access  Private
const createEvent = async (req, res) => {
  try {
    const { title, description, category, location, latitude, longitude, date, capacity, visibility } = req.body;

    // Manual Validation
    if (!title || !description || !category || !location || !latitude || !longitude || !date || !capacity) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const event = await Event.create({
      title,
      description,
      category,
      location,
      latitude,
      longitude,
      geometry: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      date,
      capacity,
      visibility,
      hostId: req.user.id
    });

    // Award points for creating an event
    await gamificationService.awardPoints(req.user.id, 50);

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    // Only return public events for standard fetching (unless implemented otherwise)
    // Here we can return all public events.
    const events = await Event.find({ visibility: 'public' })
      .populate('hostId', 'name profilePic')
      .sort({ createdAt: -1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('hostId', 'name profilePic');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check for user and ensure they are the host
    if (event.hostId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized to update this event' });
    }

    // If latitude and longitude are updated, update the geometry as well
    const updateData = { ...req.body };
    if (updateData.latitude && updateData.longitude) {
      updateData.geometry = {
        type: 'Point',
        coordinates: [updateData.longitude, updateData.latitude]
      };
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check for user and ensure they are the host
    if (event.hostId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized to delete this event' });
    }

    await event.deleteOne();

    res.status(200).json({ id: req.params.id, message: 'Event removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get nearby events
// @route   GET /api/events/nearby?lat=&lng=&radius=
// @access  Public
const getNearbyEvents = async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;

    if (!lat || !lng || !radius) {
      return res.status(400).json({ message: 'Please provide lat, lng, and radius (in km)' });
    }

    const radiusInMeters = parseFloat(radius) * 1000;
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);

    const events = await Event.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [lngNum, latNum]
          },
          distanceField: 'distance', // Output field with the calculated distance
          maxDistance: radiusInMeters,
          spherical: true,
          distanceMultiplier: 0.001 // Convert meters to kilometers in the output
        }
      },
      {
        $match: { visibility: 'public' }
      }
    ]);

    // Populate host details since aggregate doesn't run Mongoose middleware automatically
    await Event.populate(events, { path: 'hostId', select: 'name profilePic' });

    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event location details
// @route   GET /api/events/location/:id
// @access  Public
const getEventLocation = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).select('title location latitude longitude geometry');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Complete an event
// @route   PATCH /api/events/:id/complete
// @access  Private
const completeEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check host authorization
    if (event.hostId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Check if already completed
    if (event.isCompleted) {
      return res.status(400).json({ message: 'Event is already marked as completed' });
    }

    // Check if event date has passed
    const now = new Date();
    const eventDate = new Date(event.date);
    if (eventDate > now) {
      return res.status(400).json({ message: 'Cannot complete an event that has not yet occurred' });
    }

    event.isCompleted = true;
    await event.save();

    // Award 100 points
    await gamificationService.awardPoints(req.user.id, 100);

    // Notify host
    await Notification.create({
      userId: req.user.id,
      title: 'Event Completed',
      message: `You earned 100 points for successfully hosting ${event.title}!`,
      type: 'SYSTEM'
    });

    res.status(200).json({ message: 'Event completed successfully', event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getNearbyEvents,
  getEventLocation,
  completeEvent
};
