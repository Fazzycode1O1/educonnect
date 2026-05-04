const router = require('express').Router();
const { getRoomMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:roomId', protect, getRoomMessages);

module.exports = router;
