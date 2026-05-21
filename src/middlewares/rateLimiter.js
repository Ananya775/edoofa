const rateLimit = require('express-rate-limit');

const createLimiter = (max = 100, windowMs = 15 * 60 * 1000) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false });

module.exports = { createLimiter };
