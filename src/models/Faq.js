const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, enum: ['Appointments', 'Billing', 'Services', 'General'], default: 'General', index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faq', faqSchema);
