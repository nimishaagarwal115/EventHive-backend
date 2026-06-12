const socketAuth = require('../middleware/socketAuth');
const Message = require('../models/Message');
const Rsvp = require('../models/Rsvp');
const Event = require('../models/Event');

module.exports = (io) => {
  // Apply JWT authentication to sockets
  io.use(socketAuth);

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (User: ${socket.user.name})`);

    socket.on('joinRoom', async (eventId) => {
      try {
        // Check if event exists
        const event = await Event.findById(eventId);
        if (!event) {
          return socket.emit('error', { message: 'Event not found' });
        }

        // Verify user has RSVP'd to the event (or is the host)
        const isHost = event.hostId.toString() === socket.user.id;
        let hasRsvpd = false;

        if (!isHost) {
          const rsvp = await Rsvp.findOne({ eventId, userId: socket.user.id });
          if (rsvp && rsvp.status !== 'Not Going') {
            hasRsvpd = true;
          }
        }

        if (!isHost && !hasRsvpd) {
          return socket.emit('error', { message: 'You must RSVP to join the event chat' });
        }

        // Join the Socket.IO room
        socket.join(eventId);
        console.log(`User ${socket.user.name} joined room ${eventId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    socket.on('leaveRoom', (eventId) => {
      socket.leave(eventId);
      console.log(`User ${socket.user.name} left room ${eventId}`);
    });

    socket.on('sendMessage', async (data) => {
      try {
        const { eventId, message } = data;

        if (!eventId || !message) {
          return socket.emit('error', { message: 'Event ID and message are required' });
        }

        // Create the message in DB
        const newMessage = await Message.create({
          eventId,
          senderId: socket.user.id,
          message
        });

        // Populate sender details for the broadcast
        const populatedMessage = await Message.findById(newMessage._id).populate('senderId', 'name profilePic');

        // Broadcast to everyone in the room (including sender)
        io.to(eventId).emit('receiveMessage', populatedMessage);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
