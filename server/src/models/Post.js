const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    communityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    type: { type: String, enum: ['discussion', 'announcement', 'poll'], default: 'discussion' },
    tags: [{ type: String, trim: true }],
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [
      {
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        body: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    attachments: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
