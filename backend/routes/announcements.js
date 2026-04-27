const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { protect, adminOnly } = require('../middleware/auth');

// GET all announcements (all logged in users)
router.get('/', protect, async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('postedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: announcements });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST create announcement (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, content, priority } = req.body;
    const ann = await Announcement.create({ title, content, priority, postedBy: req.user._id });
    const populated = await ann.populate('postedBy', 'name role');
    req.app.get('io').emit('newAnnouncement', populated);
    res.status(201).json({ success: true, data: populated });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PUT update (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    ).populate('postedBy', 'name role');
    if (!ann) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: ann });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
