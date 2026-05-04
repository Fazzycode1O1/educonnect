const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['Student', 'Moderator', 'Admin'], default: 'Student' },
    university: { type: String, trim: true },
    department: { type: String, trim: true },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
    bio: { type: String, maxlength: 500 },
    skills: [{ type: String, trim: true }],
    reputation: { type: Number, default: 0 },
    badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
    profileImage: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
