const User = require('../models/User');
const Badge = require('../models/Badge');

// Badge definitions — auto-created in DB on first check
const BADGE_DEFS = [
  { name: 'Study Streak',    description: 'Active community member',         icon: '🔥', pointsRequired: 10  },
  { name: 'Resource Sharer', description: 'Shared resources with peers',      icon: '📁', pointsRequired: 20  },
  { name: 'Helpful Answer',  description: 'Reached 50 reputation points',     icon: '💡', pointsRequired: 50  },
  { name: 'Top Contributor', description: 'Reached 100 reputation points',    icon: '🏆', pointsRequired: 100 },
];

const addReputation = async (userId, points) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { reputation: points } },
      { new: true }
    ).select('reputation badges');

    if (user) await _checkBadges(user);
  } catch {
    // Reputation is non-critical — never block the main request
  }
};

const _checkBadges = async (user) => {
  for (const def of BADGE_DEFS) {
    if (user.reputation < def.pointsRequired) continue;

    // Upsert badge document
    const badge = await Badge.findOneAndUpdate(
      { name: def.name },
      { $setOnInsert: def },
      { upsert: true, new: true }
    );

    const alreadyHas = user.badges.some((b) => b.toString() === badge._id.toString());
    if (!alreadyHas) {
      await User.findByIdAndUpdate(user._id, { $addToSet: { badges: badge._id } });
    }
  }
};

module.exports = { addReputation };
