const router = require('express').Router();
const { getUsers, getUserById, updateProfile, getLeaderboard } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/leaderboard', protect, getLeaderboard);
router.get('/', protect, getUsers);
router.put('/profile', protect, updateProfile);
router.get('/:id', protect, getUserById);

module.exports = router;
