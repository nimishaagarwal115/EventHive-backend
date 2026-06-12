const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a description']
    },
    category: {
      type: String,
      required: [true, 'Please add a category']
    },
    location: {
      type: String,
      required: [true, 'Please add a location']
    },
    latitude: {
      type: Number,
      required: [true, 'Please add latitude']
    },
    longitude: {
      type: Number,
      required: [true, 'Please add longitude']
    },
    geometry: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        index: '2dsphere'
      }
    },
    date: {
      type: Date,
      required: [true, 'Please add an event date']
    },
    capacity: {
      type: Number,
      required: [true, 'Please add event capacity']
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public'
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Create 2dsphere index on the geometry field
eventSchema.index({ geometry: '2dsphere' });

module.exports = mongoose.model('Event', eventSchema);
