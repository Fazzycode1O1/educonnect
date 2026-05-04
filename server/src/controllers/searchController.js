const User = require('../models/User');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Question = require('../models/Question');
const Resource = require('../models/Resource');

// GET /api/search?query=
exports.search = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query || query.trim().length < 2) return res.status(400).json({ success: false, message: 'Query must be at least 2 characters.' });

    const regex = new RegExp(query, 'i');

    const [users, communities, posts, questions, resources] = await Promise.all([
      User.find({ $or: [{ name: regex }, { university: regex }, { department: regex }] }).select('name email university department profileImage').limit(10),
      Community.find({ $or: [{ name: regex }, { courseCode: regex }, { description: regex }] }).select('name courseCode description').limit(10),
      Post.find({ $or: [{ title: regex }, { body: regex }, { tags: regex }] }).select('title type tags createdAt').populate('authorId', 'name').limit(10),
      Question.find({ $or: [{ title: regex }, { body: regex }, { tags: regex }] }).select('title tags createdAt').populate('authorId', 'name').limit(10),
      Resource.find({ $or: [{ title: regex }, { description: regex }, { tags: regex }] }).select('title fileType tags createdAt').populate('uploaderId', 'name').limit(10),
    ]);

    res.json({ success: true, results: { users, communities, posts, questions, resources } });
  } catch (err) { next(err); }
};
