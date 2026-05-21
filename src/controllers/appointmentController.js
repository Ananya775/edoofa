const { query, body } = require('express-validator');
const Appointment = require('../models/Appointment');

const listValidators = [
  query('clientId').optional().isString(),
  query('lawyerId').optional().isString(),
];

async function list(req, res, next) {
  try {
    const { clientId, lawyerId } = req.query;
    const filter = {};
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (currentUser.role === 'client') {
      filter.clientId = currentUser.id;
    } else if (currentUser.role === 'lawyer') {
      filter.lawyerId = currentUser.id;
    } else if (currentUser.role === 'admin') {
      if (clientId) filter.clientId = clientId;
      if (lawyerId) filter.lawyerId = lawyerId;
    }

    const docs = await Appointment.find(filter)
      .populate('clientId', 'name email')
      .populate('lawyerId', 'name email')
      .sort({ date: 1 });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

const createValidators = [
  body('lawyerId').isString(),
  body('date').isISO8601().toDate(),
  body('message').optional().isString(),
  body('clientName').optional().isString(),
  body('clientEmail').optional().isEmail(),
];

async function create(req, res, next) {
  try {
    const { lawyerId, date, timeSlot, message, clientName, clientEmail } = req.body;
    const clientId = req.user?.id;

    if (!clientId && !(clientName && clientEmail)) {
      // Not logged in and no guest info provided
      return res.status(401).json({ message: 'Unauthorized: please provide name and email or login as client' });
    }

    if (new Date(date).getTime() < Date.now() - 60 * 1000) {
      return res.status(400).json({ message: 'Date must be in the future' });
    }

    // Prevent double booking: check for same lawyer and exact date/time
    const conflict = await Appointment.findOne({ lawyerId, date });
    if (conflict) return res.status(409).json({ message: 'Time slot not available' });

    const payload = { lawyerId, date, timeSlot, message, status: 'pending' };
    if (clientId) payload.clientId = clientId;
    else {
      payload.clientName = clientName;
      payload.clientEmail = clientEmail;
    }

    const doc = await Appointment.create(payload);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

const statusValidators = [
  body('status').isIn(['pending', 'approved', 'rejected', 'rescheduled']),
];

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    const doc = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, updateStatus, listValidators, createValidators, statusValidators };
