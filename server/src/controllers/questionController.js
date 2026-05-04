const Question = require('../models/Question');
const { addReputation } = require('../utils/reputation');

// POST /api/questions
exports.createQuestion = async (req, res, next) => {
  try {
    const { communityId, title, body, tags } = req.body;
    if (!communityId || !title || !body) return res.status(400).json({ success: false, message: 'communityId, title, and body are required.' });

    const question = await Question.create({ communityId, authorId: req.user.id, title, body, tags });
    addReputation(req.user.id, 3);
    res.status(201).json({ success: true, question });
  } catch (err) { next(err); }
};

// GET /api/questions
exports.getQuestions = async (req, res, next) => {
  try {
    const filter = req.query.communityId ? { communityId: req.query.communityId } : {};
    const questions = await Question.find(filter)
      .populate('authorId', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: questions.length, questions });
  } catch (err) { next(err); }
};

// GET /api/questions/:id
exports.getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('authorId', 'name profileImage')
      .populate('answers.authorId', 'name profileImage');
    if (!question) return res.status(404).json({ success: false, message: 'Question not found.' });
    res.json({ success: true, question });
  } catch (err) { next(err); }
};

// POST /api/questions/:id/answer
exports.addAnswer = async (req, res, next) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ success: false, message: 'Answer body is required.' });

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { $push: { answers: { authorId: req.user.id, body } } },
      { new: true }
    ).populate('answers.authorId', 'name profileImage');
    if (!question) return res.status(404).json({ success: false, message: 'Question not found.' });
    addReputation(req.user.id, 10);
    res.status(201).json({ success: true, answers: question.answers });
  } catch (err) { next(err); }
};

// POST /api/questions/:id/upvote
exports.upvoteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found.' });

    const alreadyVoted = question.upvotes.includes(req.user.id);
    if (alreadyVoted) {
      question.upvotes.pull(req.user.id);
    } else {
      question.upvotes.push(req.user.id);
      addReputation(question.authorId, 2);
    }
    await question.save();
    res.json({ success: true, upvotes: question.upvotes.length, voted: !alreadyVoted });
  } catch (err) { next(err); }
};

// POST /api/questions/:id/verify-answer
exports.verifyAnswer = async (req, res, next) => {
  try {
    const { answerId } = req.body;
    if (!answerId) return res.status(400).json({ success: false, message: 'answerId is required.' });

    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found.' });
    if (question.authorId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Only the question author can verify an answer.' });

    question.verifiedAnswer = answerId;
    await question.save();
    res.json({ success: true, verifiedAnswer: question.verifiedAnswer });
  } catch (err) { next(err); }
};
