const router = require('express').Router();
const {
  createPost, getRecentPosts, getPostsByCommunity, getPostById, updatePost, deletePost, upvotePost, addComment,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createPost);
router.get('/', protect, getRecentPosts);
router.get('/community/:communityId', protect, getPostsByCommunity);
router.get('/:id', protect, getPostById);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/upvote', protect, upvotePost);
router.post('/:id/comment', protect, addComment);

module.exports = router;
