require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Badge = require('../models/Badge');

const badges = [
  {
    name: 'First Event Hosted',
    description: 'Awarded for hosting your first event!',
    icon: '🎉',
    pointsRequired: 50
  },
  {
    name: 'Active Participant',
    description: 'Awarded for reaching 100 points through participation.',
    icon: '🔥',
    pointsRequired: 100
  },
  {
    name: 'Community Builder',
    description: 'Awarded for reaching 250 points.',
    icon: '🤝',
    pointsRequired: 250
  },
  {
    name: 'Event Master',
    description: 'Awarded for reaching 500 points.',
    icon: '👑',
    pointsRequired: 500
  },
  {
    name: 'Top Organizer',
    description: 'Awarded for reaching 1000 points.',
    icon: '🏆',
    pointsRequired: 1000
  }
];

const seedBadges = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected to seed badges.');

    await Badge.deleteMany(); // Clear existing
    console.log('Existing badges cleared.');

    await Badge.insertMany(badges);
    console.log('Badges seeded successfully!');

    process.exit();
  } catch (error) {
    console.error('Error seeding badges:', error);
    process.exit(1);
  }
};

seedBadges();
