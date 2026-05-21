const express = require('express');
const validate = require('../middlewares/validation');
const role = require('../middlewares/role');
const auth = require('../middlewares/auth');
const { list, create, listValidators, upsertValidators } = require('../controllers/faqController');

const router = express.Router();

router.get('/', listValidators, validate, list);
router.post('/', auth(), role(['admin']), upsertValidators, validate, create);

module.exports = router;
