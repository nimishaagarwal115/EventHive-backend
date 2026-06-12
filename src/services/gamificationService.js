const User = require('../models/User');
const Badge = require('../models/Badge');
const UserBadge = require('../models/UserBadge');
const Notification = require('../models/Notification');

// Core gamification logic
const awardPoints = async (userId, pointsToAdd) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    user.points += pointsToAdd;
    await user.save();

    // Check for new badges
    await evaluateBadges(user);
  } catch (error) {
    console.error('Error awarding points:', error);
  }
};

const evaluateBadges = async (user) => {
  try {
    // Fetch all badges user is eligible for based on points
    const eligibleBadges = await Badge.find({ pointsRequired: { $lte: user.points } });

    // Fetch badges user already has
    const userBadges = await UserBadge.find({ userId: user._id });
    const earnedBadgeIds = userBadges.map(ub => ub.badgeId.toString());

    // Filter to find newly earned badges
    const newBadges = eligibleBadges.filter(badge => !earnedBadgeIds.includes(badge._id.toString()));

    for (const badge of newBadges) {
      // Create UserBadge record
      await UserBadge.create({
        userId: user._id,
        badgeId: badge._id
      });

      // Optionally update the user's string array of badges (if frontend relies on it)
      if (!user.badges.includes(badge.name)) {
        user.badges.push(badge.name);
        await user.save();
      }

      // Generate a notification for the newly earned badge
      await Notification.create({
        userId: user._id,
        title: 'New Badge Unlocked!',
        message: `Congratulations! You've earned the "${badge.name}" badge.`,
        type: 'SYSTEM'
      });
    }
  } catch (error) {
    console.error('Error evaluating badges:', error);
  }
};

module.exports = {
  awardPoints,
  evaluateBadges
};
