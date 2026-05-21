const express = require('express');
const validate = require('../middlewares/validation');
const { register, registerValidators, login, loginValidators, logout } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerValidators, validate, register);
router.post('/login', loginValidators, validate, login);
router.post('/logout', logout);

module.exports = router;
