const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, maxlength: 500 },
    fileUrl: { type: String, required: true },
    fileType: { type: String, trim: true },
    communityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
    downloads: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', resourceSchema);
