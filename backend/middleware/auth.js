/* ─────────────────────────────────────────────────────────────
   middleware/auth.js
   JWT authentication guard.
   Attach to any route that requires a signed-in user.
   On success, sets req.userId and req.userEmail.
───────────────────────────────────────────────────────────── */
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'goaltracker_secret_change_in_prod';

function authMiddleware(req, res, next) {
  // Accept token from Authorization header: "Bearer <token>"
  const header = req.headers['authorization'] || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'No token provided. Please sign in.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    // Confirm user still exists in the DB
    const user = User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ error: 'User not found. Please sign in again.' });
    }

    req.userId    = user.id;
    req.userEmail = user.email;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
    return res.status(401).json({ error: 'Invalid token. Please sign in again.' });
  }
}

module.exports = authMiddleware;