/* ─────────────────────────────────────────────────────────────
   middleware/validate.js
   Lightweight request-body validation helpers.
   Each exported function is an Express middleware that either
   calls next() or returns a 400 with a clear error message.
───────────────────────────────────────────────────────────── */

/** Ensure required string fields are present and non-empty */
function requireFields(...fields) {
  return (req, res, next) => {
    for (const field of fields) {
      const val = req.body[field];
      if (val === undefined || val === null || String(val).trim() === '') {
        return res.status(400).json({ error: `Field '${field}' is required.` });
      }
    }
    next();
  };
}

/** Basic email format check */
function validateEmail(req, res, next) {
  const email = (req.body.email || '').trim();
  const re    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  next();
}

/** Password minimum length */
function validatePassword(req, res, next) {
  const password = req.body.password || '';
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  next();
}

/** Positive number check for targetAmount / amount */
function validateAmount(field = 'targetAmount') {
  return (req, res, next) => {
    const val = parseFloat(req.body[field]);
    if (isNaN(val) || val <= 0) {
      return res.status(400).json({ error: `'${field}' must be a positive number.` });
    }
    next();
  };
}

module.exports = { requireFields, validateEmail, validatePassword, validateAmount };