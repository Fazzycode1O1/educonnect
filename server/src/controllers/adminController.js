const User = require('../models/User');
const Post = require('../models/Post');
const Community = require('../models/Community');
const Question = require('../models/Question');
const Resource = require('../models/Resource');

// GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [users, communities, posts, questions, resources] = await Promise.all([
      User.countDocuments(),
      Community.countDocuments(),
      Post.countDocuments(),
      Question.countDocuments(),
      Resource.countDocuments(),
    ]);
    res.json({ success: true, stats: { users, communities, posts, questions, resources } });
  } catch (err) { next(err); }
};

// GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) { next(err); }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) { next(err); }
};

// DELETE /api/admin/posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    await Community.findByIdAndUpdate(post.communityId, { $pull: { posts: post._id } });
    res.json({ success: true, message: 'Post deleted.' });
  } catch (err) { next(err); }
};
