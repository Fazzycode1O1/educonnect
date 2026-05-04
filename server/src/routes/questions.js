const router = require('express').Router();
const {
  createQuestion, getQuestions, getQuestionById, addAnswer, upvoteQuestion, verifyAnswer,
} = require('../controllers/questionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createQuestion);
router.get('/', protect, getQuestions);
router.get('/:id', protect, getQuestionById);
router.post('/:id/answer', protect, addAnswer);
router.post('/:id/upvote', protect, upvoteQuestion);
router.post('/:id/verify-answer', protect, verifyAnswer);

module.exports = router;
