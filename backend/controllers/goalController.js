/* ─────────────────────────────────────────────────────────────
   controllers/goalController.js
   CRUD for savings goals + the deposit action.
───────────────────────────────────────────────────────────── */
const Goal     = require('../models/Goal');
const Activity = require('../models/Activity');

/* ── GET /api/goals ──────────────────────────────────────── */
function getGoals(req, res, next) {
  try {
    const goals = Goal.allForUser(req.userId);
    res.json({ goals });
  } catch (err) {
    next(err);
  }
}

/* ── GET /api/goals/:id ──────────────────────────────────── */
function getGoal(req, res, next) {
  try {
    const goal = Goal.findByIdForUser(req.params.id, req.userId);
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });
    res.json({ goal });
  } catch (err) {
    next(err);
  }
}

/* ── POST /api/goals ─────────────────────────────────────── */
function createGoal(req, res, next) {
  try {
    const { title, desc, targetAmount, deadline } = req.body;

    const goal = Goal.create({
      userId: req.userId,
      title:  title.trim(),
      desc:   (desc || '').trim(),
      targetAmount,
      deadline,
    });

    res.status(201).json({ message: 'Goal created.', goal });
  } catch (err) {
    next(err);
  }
}

/* ── PUT /api/goals/:id ──────────────────────────────────── */
function updateGoal(req, res, next) {
  try {
    const goal = Goal.findByIdForUser(req.params.id, req.userId);
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });

    const allowed = ['title', 'desc', 'targetAmount', 'deadline'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    // Re-check completed status if targetAmount changed
    if (updates.targetAmount !== undefined) {
      updates.targetAmount = parseFloat(updates.targetAmount);
      updates.completed    = goal.savedAmount >= updates.targetAmount;
    }

    const updated = Goal.update(goal.id, updates);
    res.json({ message: 'Goal updated.', goal: updated });
  } catch (err) {
    next(err);
  }
}

/* ── DELETE /api/goals/:id ───────────────────────────────── */
function deleteGoal(req, res, next) {
  try {
    const goal = Goal.findByIdForUser(req.params.id, req.userId);
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });

    Goal.delete(goal.id);
    res.json({ message: 'Goal deleted.' });
  } catch (err) {
    next(err);
  }
}

/* ── POST /api/goals/:id/deposit ─────────────────────────── */
function deposit(req, res, next) {
  try {
    const goal = Goal.findByIdForUser(req.params.id, req.userId);
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });
    if (goal.completed) {
      return res.status(400).json({ error: 'This goal is already completed.' });
    }

    const amount = parseFloat(req.body.amount);
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Deposit amount must be a positive number.' });
    }

    const newSaved    = goal.savedAmount + amount;
    const isCompleted = newSaved >= goal.targetAmount;

    const updatedGoal = Goal.update(goal.id, {
      savedAmount: newSaved,
      completed:   isCompleted,
    });

    const entry = Activity.create({
      userId:    req.userId,
      goalId:    goal.id,
      goalTitle: goal.title,
      amount,
      note:      (req.body.note || '').trim(),
    });

    res.json({
      message:   isCompleted ? 'Goal completed! 🎉' : 'Deposit recorded.',
      goal:      updatedGoal,
      activity:  entry,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getGoals, getGoal, createGoal, updateGoal, deleteGoal, deposit };