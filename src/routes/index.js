const express = require('express');

const authRoutes = require('./auth');
const attorneyRoutes = require('./attorneys');
const appointmentRoutes = require('./appointments');
const testimonialRoutes = require('./testimonials');
const faqRoutes = require('./faqs');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/attorneys', attorneyRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/faqs', faqRoutes);

module.exports = router;
