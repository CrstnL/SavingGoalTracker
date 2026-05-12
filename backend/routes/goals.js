/* ─────────────────────────────────────────────────────────────
   routes/goals.js
   All routes are protected (require valid JWT).

   GET    /api/goals              — list user's goals
   POST   /api/goals              — create a goal
   GET    /api/goals/:id          — get one goal
   PUT    /api/goals/:id          — update a goal
   DELETE /api/goals/:id          — delete a goal
   POST   /api/goals/:id/deposit  — deposit money into a goal
───────────────────────────────────────────────────────────── */
const router   = require('express').Router();
const authMw   = require('../middleware/auth');
const goalCtrl = require('../controllers/goalController');
const { requireFields, validateAmount } = require('../middleware/validate');

// All goal routes require authentication
router.use(authMw);

router.get('/',    goalCtrl.getGoals);
router.get('/:id', goalCtrl.getGoal);

router.post(
  '/',
  requireFields('title', 'targetAmount', 'deadline'),
  validateAmount('targetAmount'),
  goalCtrl.createGoal
);

router.put(
  '/:id',
  goalCtrl.updateGoal
);

router.delete('/:id', goalCtrl.deleteGoal);

router.post(
  '/:id/deposit',
  requireFields('amount'),
  validateAmount('amount'),
  goalCtrl.deposit
);

module.exports = router;