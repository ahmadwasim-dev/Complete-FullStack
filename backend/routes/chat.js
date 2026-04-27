const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// GET last 100 messages
router.get('/', protect, async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('sender', 'name role servantType profilePic')
      .sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: messages.reverse() });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST new message (saved to DB + emitted via socket)
router.post('/', protect, async (req, res) => {
  try {
    const { content, type } = req.body;
    const message = await Message.create({ sender: req.user._id, content, type: type || 'message' });
    const populated = await message.populate('sender', 'name role servantType profilePic');
    req.app.get('io').emit('receiveMessage', populated);
    res.status(201).json({ success: true, data: populated });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
