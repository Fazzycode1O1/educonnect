const router = require('express').Router();
const { getStats, getUsers, deleteUser, deletePost } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const adminOnly = [protect, authorizeRoles('Admin')];

router.get('/stats', ...adminOnly, getStats);
router.get('/users', ...adminOnly, getUsers);
router.delete('/users/:id', ...adminOnly, deleteUser);
router.delete('/posts/:id', ...adminOnly, deletePost);

module.exports = router;
