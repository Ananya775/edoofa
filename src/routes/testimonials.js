const express = require('express');
const validate = require('../middlewares/validation');
const role = require('../middlewares/role');
const auth = require('../middlewares/auth');
const { list, create, approve, listValidators, upsertValidators } = require('../controllers/testimonialController');

const router = express.Router();

router.get('/', listValidators, validate, list);
router.post('/', auth(), role(['client', 'admin']), upsertValidators, validate, create);
router.put('/:id/approve', auth(), role(['admin']), approve);

module.exports = router;
