/* ─────────────────────────────────────────────────────────────
   controllers/authController.js
   Handles user registration, login, and profile fetch.
───────────────────────────────────────────────────────────── */
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');

const JWT_SECRET  = process.env.JWT_SECRET  || 'goaltracker_secret_change_in_prod';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

/** Issue a signed JWT for a user record */
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

/* ── POST /api/auth/register ─────────────────────────────── */
async function register(req, res, next) {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // Email already taken?
    if (User.findByEmail(email)) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user   = User.create({ name: name.trim(), email: email.trim(), password: hashed });
    const token  = signToken(user);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: User.toPublic(user),
    });
  } catch (err) {
    next(err);
  }
}

/* ── POST /api/auth/login ────────────────────────────────── */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'No account found with that email.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    const token = signToken(user);

    res.json({
      message: 'Signed in successfully.',
      token,
      user: User.toPublic(user),
    });
  } catch (err) {
    next(err);
  }
}

/* ── GET /api/auth/me  (protected) ──────────────────────── */
function me(req, res, next) {
  try {
    const user = require('../models/User').findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: User.toPublic(user) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };