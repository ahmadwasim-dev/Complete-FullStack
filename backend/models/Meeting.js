const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  date:        { type: Date, required: true },
  time:        { type: String, required: true },
  venue:       { type: String, required: true },
  postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('Meeting', meetingSchema);
