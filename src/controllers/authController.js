const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const Attorney = require('../models/Attorney');

const registerValidators = [
  body('name').isLength({ min: 2 }).withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Min 6 char password'),
  body('role').isIn(['client', 'lawyer', 'admin']).withMessage('Invalid role'),
];

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role });

    if (role === 'lawyer') {
      await Attorney.create({
        name,
        linkedUserId: user._id,
        specialties: [],
        experience: 0,
        education: [],
        achievements: [],
        profileImage: ''
      });
    }

    res.status(201).json({ message: 'Registered successfully', user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    next(err);
  }
}

const loginValidators = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Min 6 char password'),
  body('role').isIn(['client', 'lawyer', 'admin']).withMessage('Invalid role'),
];

async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email, role });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '2h' });
    const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 2 * 60 * 60 * 1000 };
    res.cookie('token', token, cookieOptions);
    res.json({ message: 'Login successful', role: user.role });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
}

module.exports = { register, registerValidators, login, loginValidators, logout };
