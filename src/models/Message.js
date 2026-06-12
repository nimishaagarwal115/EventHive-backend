const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Index to quickly fetch messages by event room and sort by time
messageSchema.index({ eventId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
