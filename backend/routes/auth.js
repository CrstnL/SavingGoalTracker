/* ─────────────────────────────────────────────────────────────
   routes/auth.js
   Public:    POST /api/auth/register
              POST /api/auth/login
   Protected: GET  /api/auth/me
───────────────────────────────────────────────────────────── */
const router     = require('express').Router();
const authCtrl   = require('../controllers/authController');
const authMw     = require('../middleware/auth');
const { requireFields, validateEmail, validatePassword } = require('../middleware/validate');

// Register
router.post(
  '/register',
  requireFields('name', 'email', 'password', 'confirmPassword'),
  validateEmail,
  validatePassword,
  authCtrl.register
);

// Login
router.post(
  '/login',
  requireFields('email', 'password'),
  validateEmail,
  authCtrl.login
);

// Get current user (protected)
router.get('/me', authMw, authCtrl.me);

module.exports = router;