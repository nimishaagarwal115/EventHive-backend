const mongoose = require('mongoose');

const rsvpSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['Going', 'Maybe', 'Not Going'],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to ensure one RSVP per user per event, and to speed up lookups
rsvpSchema.index({ eventId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Rsvp', rsvpSchema);
