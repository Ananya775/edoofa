const { query, body } = require('express-validator');
const Faq = require('../models/Faq');

const listValidators = [
  query('category').optional().isString(),
];

async function list(req, res, next) {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.category = category;
    const docs = await Faq.find(filter).sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

const upsertValidators = [
  body('question').isString().isLength({ min: 5 }),
  body('answer').isString().isLength({ min: 5 }),
  body('category').optional().isString(),
];

async function create(req, res, next) {
  try {
    const doc = await Faq.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, listValidators, upsertValidators };
