const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['client', 'lawyer', 'admin'], default: 'client', index: true },
    bio: { type: String },
    specialties: [{ type: String, index: true }],
    profileImage: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
