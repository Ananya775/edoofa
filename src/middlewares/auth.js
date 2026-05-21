const jwt = require('jsonwebtoken');

function auth(required = true) {
  return (req, res, next) => {
    try {
      const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
      if (!token) {
        if (required) return res.status(401).json({ message: 'Unauthorized' });
        req.user = null;
        return next();
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
}

module.exports = auth;
