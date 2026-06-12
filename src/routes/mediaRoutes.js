const express = require('express');
const router = express.Router();
const { uploadMedia, getEventMedia, deleteMedia } = require('../controllers/mediaController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// @route   POST /api/media/upload
// @desc    Upload media (requires 'image' field in form-data)
router.post('/upload', protect, upload.single('image'), uploadMedia);

// @route   GET /api/media/event/:eventId
// @desc    Get all media for an event
router.get('/event/:eventId', getEventMedia);

// @route   DELETE /api/media/:id
// @desc    Delete a specific media item
router.delete('/:id', protect, deleteMedia);

module.exports = router;
