const { query, body } = require('express-validator');
const Attorney = require('../models/Attorney');

const listValidators = [
  query('specialty').optional().isString(),
  query('experience').optional().isInt({ min: 0 }),
  query('search').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 50 }),
];

async function list(req, res, next) {
  try {
    const { specialty, experience, search } = req.query;
    const limit = parseInt(req.query.limit || '0', 10);
    const filter = {};
    if (specialty) filter.specialties = { $in: [specialty] };
    if (experience) filter.experience = { $gte: Number(experience) };
    if (search) filter.name = { $regex: search, $options: 'i' };
    const q = Attorney.find(filter).sort({ createdAt: -1 });
    if (limit) q.limit(limit);
    const attorneys = await q;
    res.json(attorneys);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const a = await Attorney.findById(req.params.id);
    if (!a) return res.status(404).json({ message: 'Not found' });
    res.json(a);
  } catch (err) {
    next(err);
  }
}

const upsertValidators = [
  body('name').isString().isLength({ min: 2 }),
  body('specialties').isArray().optional({ nullable: true }),
  body('experience').optional().isInt({ min: 0 }),
];

async function create(req, res, next) {
  try {
    // If a file was uploaded via multer, set profileImage path so frontend can display it
    if (req.file) {
      req.body.profileImage = `/public/images/attorneys/${req.file.filename}`;
    }
    const doc = await Attorney.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    // If a new file was uploaded, set profileImage accordingly
    if (req.file) {
      req.body.profileImage = `/public/images/attorneys/${req.file.filename}`;
    }
    const doc = await Attorney.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const r = await Attorney.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove, listValidators, upsertValidators };
