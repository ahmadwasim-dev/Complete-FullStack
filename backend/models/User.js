const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true, minlength: 6 },

  // Role: admin | member | servant
  role: { type: String, enum: ['admin', 'member', 'servant'], default: 'member' },

  // Servant-specific fields
  servantType: {
    type: String,
    enum: ['plumber', 'electrician', 'ironman', 'carpenter', 'painter', 'cleaner', 'security', 'gardener', 'other'],
    default: null
  },
  isAvailable: { type: Boolean, default: true }, // true = Free, false = Busy

  // Profile
  profilePic: { type: String, default: '' },
  flatNumber: { type: String, default: '' },
  societyBlock: { type: String, default: '' },

  isApproved: { type: Boolean, default: true }, // admin can set false to block
  createdAt: { type: Date, default: Date.now }
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
