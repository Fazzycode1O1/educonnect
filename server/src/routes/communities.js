const router = require('express').Router();
const {
  createCommunity, getCommunities, getCommunityById, joinCommunity, leaveCommunity,
} = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createCommunity);
router.get('/', protect, getCommunities);
router.get('/:id', protect, getCommunityById);
router.post('/:id/join', protect, joinCommunity);
router.post('/:id/leave', protect, leaveCommunity);

module.exports = router;
