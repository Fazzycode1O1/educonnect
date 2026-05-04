const Message = require('../models/Message');

// GET /api/messages/:roomId
exports.getRoomMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { limit = 50, before } = req.query;

    const filter = { roomId };
    if (before) filter.timestamp = { $lt: new Date(before) };

    const messages = await Message.find(filter)
      .populate('senderId', 'name profileImage')
      .sort({ timestamp: -1 })
      .limit(Number(limit));

    // Return in chronological order
    res.json({ success: true, count: messages.length, messages: messages.reverse() });
  } catch (err) { next(err); }
};
