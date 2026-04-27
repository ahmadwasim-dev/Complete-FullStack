const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET all servants grouped by type, with optional search
router.get('/', protect, async (req, res) => {
  try {
    const { search, type } = req.query;
    const query = { role: 'servant' };
    if (type) query.servantType = type;
    if (search) query.name = { $regex: search, $options: 'i' };

    const servants = await User.find(query).select('-password').sort({ servantType: 1, name: 1 });

    // Group by servantType
    const grouped = {};
    servants.forEach(s => {
      const key = s.servantType || 'other';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(s);
    });

    res.json({ success: true, data: servants, grouped });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PATCH toggle own availability (servant only)
router.patch('/availability', protect, async (req, res) => {
  try {
    if (req.user.role !== 'servant')
      return res.status(403).json({ success: false, message: 'Only servants can toggle availability' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isAvailable: !req.user.isAvailable },
      { new: true }
    ).select('-password');

    req.app.get('io').emit('servantStatusChanged', { userId: user._id, isAvailable: user.isAvailable });
    res.json({ success: true, data: user, message: `Status set to ${user.isAvailable ? 'Free' : 'Busy'}` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PATCH admin sets servant availability
router.patch('/:id/availability', protect, adminOnly, async (req, res) => {
  try {
    const { isAvailable } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isAvailable }, { new: true }).select('-password');
    res.json({ success: true, data: user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE servant (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Servant removed' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
