const Community = require('../models/Community');
const User = require('../models/User');

// POST /api/communities
exports.createCommunity = async (req, res, next) => {
  try {
    const { name, courseCode, description } = req.body;
    if (!name || !courseCode) return res.status(400).json({ success: false, message: 'Name and courseCode are required.' });

    const community = await Community.create({
      name, courseCode, description, createdBy: req.user.id, members: [req.user.id],
    });
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { courses: community._id } });
    res.status(201).json({ success: true, community });
  } catch (err) { next(err); }
};

// GET /api/communities
exports.getCommunities = async (req, res, next) => {
  try {
    const communities = await Community.find()
      .populate('createdBy', 'name email')
      .select('-posts -resources');
    res.json({ success: true, count: communities.length, communities });
  } catch (err) { next(err); }
};

// GET /api/communities/:id
exports.getCommunityById = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('members', 'name profileImage')
      .populate('posts')
      .populate('resources');
    if (!community) return res.status(404).json({ success: false, message: 'Community not found.' });
    res.json({ success: true, community });
  } catch (err) { next(err); }
};

// POST /api/communities/:id/join
exports.joinCommunity = async (req, res, next) => {
  try {
    const community = await Community.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: req.user.id } },
      { new: true }
    );
    if (!community) return res.status(404).json({ success: false, message: 'Community not found.' });
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { courses: community._id } });
    res.json({ success: true, message: 'Joined community.' });
  } catch (err) { next(err); }
};

// POST /api/communities/:id/leave
exports.leaveCommunity = async (req, res, next) => {
  try {
    const community = await Community.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.user.id } },
      { new: true }
    );
    if (!community) return res.status(404).json({ success: false, message: 'Community not found.' });
    await User.findByIdAndUpdate(req.user.id, { $pull: { courses: community._id } });
    res.json({ success: true, message: 'Left community.' });
  } catch (err) { next(err); }
};
