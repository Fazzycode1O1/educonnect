const Post = require('../models/Post');
const Community = require('../models/Community');
const { addReputation } = require('../utils/reputation');

// POST /api/posts
exports.createPost = async (req, res, next) => {
  try {
    const { communityId, title, body, type, tags, attachments } = req.body;
    if (!communityId || !title || !body) return res.status(400).json({ success: false, message: 'communityId, title, and body are required.' });

    const post = await Post.create({ communityId, authorId: req.user.id, title, body, type, tags, attachments });
    await Community.findByIdAndUpdate(communityId, { $push: { posts: post._id } });
    addReputation(req.user.id, 5);
    res.status(201).json({ success: true, post });
  } catch (err) { next(err); }
};

// GET /api/posts
exports.getRecentPosts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const posts = await Post.find()
      .populate('authorId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json({ success: true, count: posts.length, posts });
  } catch (err) { next(err); }
};

// GET /api/posts/community/:communityId
exports.getPostsByCommunity = async (req, res, next) => {
  try {
    const posts = await Post.find({ communityId: req.params.communityId })
      .populate('authorId', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: posts.length, posts });
  } catch (err) { next(err); }
};

// GET /api/posts/:id
exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('authorId', 'name profileImage')
      .populate('comments.authorId', 'name profileImage');
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    res.json({ success: true, post });
  } catch (err) { next(err); }
};

// PUT /api/posts/:id
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.authorId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const { title, body, tags } = req.body;
    if (title) post.title = title;
    if (body) post.body = body;
    if (tags) post.tags = tags;
    await post.save();
    res.json({ success: true, post });
  } catch (err) { next(err); }
};

// DELETE /api/posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.authorId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    await post.deleteOne();
    await Community.findByIdAndUpdate(post.communityId, { $pull: { posts: post._id } });
    res.json({ success: true, message: 'Post deleted.' });
  } catch (err) { next(err); }
};

// POST /api/posts/:id/upvote
exports.upvotePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const alreadyVoted = post.upvotes.includes(req.user.id);
    if (alreadyVoted) {
      post.upvotes.pull(req.user.id);
    } else {
      post.upvotes.push(req.user.id);
      addReputation(post.authorId, 2);
    }
    await post.save();
    res.json({ success: true, upvotes: post.upvotes.length, voted: !alreadyVoted });
  } catch (err) { next(err); }
};

// POST /api/posts/:id/comment
exports.addComment = async (req, res, next) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ success: false, message: 'Comment body is required.' });

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { authorId: req.user.id, body } } },
      { new: true }
    ).populate('comments.authorId', 'name profileImage');
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    res.status(201).json({ success: true, comments: post.comments });
  } catch (err) { next(err); }
};
