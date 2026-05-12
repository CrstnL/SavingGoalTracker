/* ─────────────────────────────────────────────────────────────
   controllers/activityController.js
   Read-only access to the current user's deposit history.
───────────────────────────────────────────────────────────── */
const Activity = require('../models/Activity');

/* ── GET /api/activity ───────────────────────────────────── */
function getActivity(req, res, next) {
  try {
    const entries = Activity.allForUser(req.userId);
    res.json({ activity: entries });
  } catch (err) {
    next(err);
  }
}

/* ── GET /api/activity/goal/:goalId ──────────────────────── */
function getActivityForGoal(req, res, next) {
  try {
    const entries = Activity.allForGoal(req.params.goalId);
    // Only expose entries that belong to this user
    const filtered = entries.filter(a => a.userId === req.userId);
    res.json({ activity: filtered });
  } catch (err) {
    next(err);
  }
}

module.exports = { getActivity, getActivityForGoal };