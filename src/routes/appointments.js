const express = require('express');
const validate = require('../middlewares/validation');
const role = require('../middlewares/role');
const auth = require('../middlewares/auth');
const { list, create, updateStatus, listValidators, createValidators, statusValidators } = require('../controllers/appointmentController');

const router = express.Router();

// Clients can create — allow unauthenticated guests by making auth optional
router.post('/', auth(false), createValidators, validate, create);

// Clients or Lawyers can list their own
router.get('/', auth(), listValidators, validate, list);

// Lawyers can update status
router.put('/:id/status', auth(), role(['lawyer']), statusValidators, validate, updateStatus);

module.exports = router;
