const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role, servantType, flatNumber, societyBlock } = req.body;

    // Check duplicate email
    const emailExists = await User.findOne({ email });
    if (emailExists)
      return res.status(400).json({ success: false, message: 'An account with this email already exists. Please use a different email.' });

    // Check duplicate phone
    const phoneExists = await User.findOne({ phone });
    if (phoneExists)
      return res.status(400).json({ success: false, message: 'An account with this phone number already exists. Please use a different phone number.' });

    // Only one admin allowed
    if (role === 'admin') {
      const adminExists = await User.findOne({ role: 'admin' });
      if (adminExists)
        return res.status(400).json({ success: false, message: 'An admin already exists for this society.' });
    }

    // Servant must provide type
    if (role === 'servant' && !servantType)
      return res.status(400).json({ success: false, message: 'Servant type is required (e.g. plumber, electrician).' });

    const user = await User.create({
      name, email, phone, password,
      role: role || 'member',
      servantType: role === 'servant' ? servantType : null,
      flatNumber: flatNumber || '',
      societyBlock: societyBlock || ''
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token: generateToken(user._id),
      user: {
        _id: user._id, name: user.name, email: user.email,
        phone: user.phone, role: user.role,
        servantType: user.servantType, isAvailable: user.isAvailable,
        flatNumber: user.flatNumber, societyBlock: user.societyBlock
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    if (!user.isApproved)
      return res.status(403).json({ success: false, message: 'Your account has been suspended. Contact admin.' });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id, name: user.name, email: user.email,
        phone: user.phone, role: user.role,
        servantType: user.servantType, isAvailable: user.isAvailable,
        flatNumber: user.flatNumber, societyBlock: user.societyBlock,
        profilePic: user.profilePic
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ success: true, user });
});

module.exports = router;
