const Media = require('../models/Media');
const Event = require('../models/Event');
const { cloudinary } = require('../config/cloudinary');
const gamificationService = require('../services/gamificationService');

// @desc    Upload new media to an event
// @route   POST /api/media/upload
// @access  Private
const uploadMedia = async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    if (!eventId) {
      // Cleanup uploaded file from cloudinary if eventId wasn't provided
      await cloudinary.uploader.destroy(req.file.filename);
      return res.status(400).json({ message: 'Please provide an associated eventId' });
    }

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      // Cleanup uploaded file from cloudinary
      await cloudinary.uploader.destroy(req.file.filename);
      return res.status(404).json({ message: 'Associated event not found' });
    }

    // req.file.path holds the secure Cloudinary URL
    // req.file.filename holds the Cloudinary public_id
    const media = await Media.create({
      eventId,
      uploadedBy: req.user.id,
      imageUrl: req.file.path,
      publicId: req.file.filename
    });

    // Award points for uploading media
    await gamificationService.awardPoints(req.user.id, 25);

    res.status(201).json(media);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all media for a specific event
// @route   GET /api/media/event/:eventId
// @access  Public
const getEventMedia = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const mediaList = await Media.find({ eventId }).sort({ createdAt: -1 });

    res.status(200).json(mediaList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete media
// @route   DELETE /api/media/:id
// @access  Private
const deleteMedia = async (req, res) => {
  try {
    const mediaId = req.params.id;
    const userId = req.user.id;

    // Find the media record
    const media = await Media.findById(mediaId).populate('eventId');

    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }

    // Authorization: Only the uploader OR the event host can delete the image
    const isUploader = media.uploadedBy.toString() === userId;
    const isHost = media.eventId.hostId.toString() === userId;

    if (!isUploader && !isHost) {
      return res.status(401).json({ message: 'Not authorized to delete this media' });
    }

    // 1. Delete image from Cloudinary
    await cloudinary.uploader.destroy(media.publicId);

    // 2. Delete document from MongoDB
    await media.deleteOne();

    res.status(200).json({ id: mediaId, message: 'Media successfully deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadMedia,
  getEventMedia,
  deleteMedia
};
