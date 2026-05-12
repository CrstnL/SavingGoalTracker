/* ─────────────────────────────────────────────────────────────
   routes/activity.js
   All routes are protected (require valid JWT).

   GET /api/activity                   — full deposit history
   GET /api/activity/goal/:goalId      — history for one goal
───────────────────────────────────────────────────────────── */
const router      = require('express').Router();
const authMw      = require('../middleware/auth');
const activityCtrl = require('../controllers/activityController');

router.use(authMw);

router.get('/',               activityCtrl.getActivity);
router.get('/goal/:goalId',   activityCtrl.getActivityForGoal);

module.exports = router;