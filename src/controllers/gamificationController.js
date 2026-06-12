const User = require('../models/User');
const Badge = require('../models/Badge');
const UserBadge = require('../models/UserBadge');

// @desc    Get leaderboard (top users by points)
// @route   GET /api/gamification/leaderboard
// @access  Public
const getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const users = await User.find()
      .sort({ points: -1 })
      .limit(limit)
      .select('name profilePic points');

    // Attach ranks
    const leaderboard = users.map((user, index) => ({
      ...user.toObject(),
      rank: index + 1
    }));

    res.status(200).json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all available badges
// @route   GET /api/gamification/badges
// @access  Public
const getBadges = async (req, res) => {
  try {
    const badges = await Badge.find().sort({ pointsRequired: 1 });
    res.status(200).json(badges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user achievements (UserBadge records)
// @route   GET /api/gamification/users/me/achievements
// @access  Private
const getMyAchievements = async (req, res) => {
  try {
    const userBadges = await UserBadge.find({ userId: req.user.id })
      .populate('badgeId', 'name description icon pointsRequired')
      .sort({ earnedAt: -1 });

    res.status(200).json(userBadges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user points
// @route   GET /api/gamification/users/me/points
// @access  Private
const getMyPoints = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('points');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ points: user.points });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getLeaderboard,
  getBadges,
  getMyAchievements,
  getMyPoints
};
