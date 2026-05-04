const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  pointsRequired: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('Badge', badgeSchema);
