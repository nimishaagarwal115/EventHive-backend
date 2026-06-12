const Message = require('../models/Message');
const Event = require('../models/Event');
const Rsvp = require('../models/Rsvp');

// Helper to check if user can access chat
const canAccessChat = async (eventId, userId) => {
  const event = await Event.findById(eventId);
  if (!event) return false;

  const isHost = event.hostId.toString() === userId;
  if (isHost) return true;

  const rsvp = await Rsvp.findOne({ eventId, userId });
  if (rsvp && rsvp.status !== 'Not Going') return true;

  return false;
};

// @desc    Get paginated message history for an event room
// @route   GET /api/chat/:eventId
// @access  Private
const getEventMessages = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const hasAccess = await canAccessChat(eventId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ message: 'You must RSVP to view the chat history' });
    }

    const messages = await Message.find({ eventId })
      .sort({ createdAt: -1 }) // Sort descending to get latest first for pagination
      .skip(skip)
      .limit(limit)
      .populate('senderId', 'name profilePic');

    // Return chronological order for UI
    messages.reverse();

    const total = await Message.countDocuments({ eventId });

    res.status(200).json({
      messages,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message via HTTP REST (Alternative to WebSocket)
// @route   POST /api/chat/send
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { eventId, message } = req.body;

    if (!eventId || !message) {
      return res.status(400).json({ message: 'Event ID and message are required' });
    }

    const hasAccess = await canAccessChat(eventId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ message: 'You must RSVP to send a message' });
    }

    const newMessage = await Message.create({
      eventId,
      senderId: req.user.id,
      message
    });

    const populatedMessage = await Message.findById(newMessage._id).populate('senderId', 'name profilePic');

    // NOTE: This endpoint does not currently emit the socket.io event 
    // because the socket instance is in server.js. Clients should use the Socket.IO `sendMessage` event.
    // To emit from here, you would attach `io` to `req.app.get('io')` in server.js.

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEventMessages,
  sendMessage
};
