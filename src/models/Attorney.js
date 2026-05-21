const mongoose = require('mongoose');

const attorneySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialties: [{ type: String }],
    experience: { type: Number, default: 0 },
    education: [{ type: String }],
    achievements: [{ type: String }],
    profileImage: { type: String },
    linkedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

attorneySchema.index({ specialties: 1 });

module.exports = mongoose.model('Attorney', attorneySchema);
