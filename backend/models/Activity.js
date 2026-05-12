/* ─────────────────────────────────────────────────────────────
   models/Activity.js
   Provides static helper methods for activity (deposit) records.
   Schema per activity:
     { id, userId, goalId, goalTitle, amount, note, timestamp }
───────────────────────────────────────────────────────────── */
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const Activity = {
  /** All activity entries for a specific user, newest first */
  allForUser(userId) {
    return db.read()
      .activity
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  /** All activity entries for a specific goal */
  allForGoal(goalId) {
    return db.read().activity.filter(a => a.goalId === goalId);
  },

  /** Record a new deposit */
  create({ userId, goalId, goalTitle, amount, note }) {
    const data = db.read();
    const entry = {
      id:        uuidv4(),
      userId,
      goalId,
      goalTitle,
      amount:    parseFloat(amount),
      note:      note || '',
      timestamp: new Date().toISOString(),
    };
    data.activity.push(entry);
    db.write(data);
    return entry;
  },
};

module.exports = Activity;