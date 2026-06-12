const express = require('express');
const router = express.Router();
const {
  getLeaderboard,
  getBadges,
  getMyAchievements,
  getMyPoints
} = require('../controllers/gamificationController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/leaderboard', getLeaderboard);
router.get('/badges', getBadges);

// Protected user routes
router.get('/users/me/achievements', protect, getMyAchievements);
router.get('/users/me/points', protect, getMyPoints);

module.exports = router;
