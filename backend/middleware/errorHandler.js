/* ─────────────────────────────────────────────────────────────
   middleware/errorHandler.js
   Central Express error-handling middleware.
   Must be registered LAST in server.js (4-arg signature).
───────────────────────────────────────────────────────────── */

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  const status  = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({ error: message });
}

module.exports = errorHandler;