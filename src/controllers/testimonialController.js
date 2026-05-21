const { query, body } = require('express-validator');
const Testimonial = require('../models/Testimonial');

const listValidators = [
  query('approved').optional().isBoolean().toBoolean(),
];

async function list(req, res, next) {
  try {
    const { approved } = req.query;
    const filter = {};
    if (approved !== undefined) filter.approved = approved;
    const docs = await Testimonial.find(filter).sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

const upsertValidators = [
  body('clientName').isString().isLength({ min: 2 }),
  body('text').isString().isLength({ min: 5 }),
  body('rating').optional().isInt({ min: 1, max: 5 }),
];

async function create(req, res, next) {
  try {
    const doc = await Testimonial.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

async function approve(req, res, next) {
  try {
    const doc = await Testimonial.findByIdAndUpdate(req.params.id, { approved: true }, { new: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, approve, listValidators, upsertValidators };
