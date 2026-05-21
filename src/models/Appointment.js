const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    clientName: { type: String },
    clientEmail: { type: String },
    lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true },
    timeSlot: { type: String },
    message: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'rescheduled'], default: 'pending', index: true },
  },
  { timestamps: true }
);

appointmentSchema.index({ lawyerId: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
