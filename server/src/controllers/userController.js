const User = require('../models/User');

const safeUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  university: u.university, department: u.department,
  bio: u.bio, skills: u.skills, reputation: u.reputation,
  badges: u.badges, profileImage: u.profileImage, createdAt: u.createdAt,
});

// GET /api/users
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json({ success: true, count: users.length, users });
  } catch (err) { next(err); }
};

// GET /api/users/:id
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash')
      .populate('badges', 'name icon').populate('courses', 'name courseCode');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

// GET /api/users/leaderboard
exports.getLeaderboard = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const users = await User.find()
      .select('name university department reputation badges profileImage')
      .populate('badges', 'name icon')
      .sort({ reputation: -1 })
      .limit(limit);
    res.json({ success: true, users });
  } catch (err) { next(err); }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'university', 'department', 'bio', 'skills', 'profileImage'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true })
      .select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) { next(err); }
};
