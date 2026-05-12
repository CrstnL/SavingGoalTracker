/* ─────────────────────────────────────────────────────────────
   models/Goal.js
   Provides static helper methods for goal records in db.json.
   Schema per goal:
     { id, userId, title, desc, targetAmount, savedAmount,
       deadline, completed, createdAt }
───────────────────────────────────────────────────────────── */
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const Goal = {
  /** All goals for a specific user */
  allForUser(userId) {
    return db.read().goals.filter(g => g.userId === userId);
  },

  /** Find one goal by id (any user) */
  findById(id) {
    return db.read().goals.find(g => g.id === id) || null;
  },

  /** Find one goal by id scoped to a user */
  findByIdForUser(id, userId) {
    return db.read().goals.find(g => g.id === id && g.userId === userId) || null;
  },

  /** Create a new goal */
  create({ userId, title, desc, targetAmount, deadline }) {
    const data = db.read();
    const goal = {
      id:           uuidv4(),
      userId,
      title,
      desc:         desc || '',
      targetAmount: parseFloat(targetAmount),
      savedAmount:  0,
      deadline,
      completed:    false,
      createdAt:    new Date().toISOString(),
    };
    data.goals.push(goal);
    db.write(data);
    return goal;
  },

  /** Update fields on an existing goal; returns the updated record */
  update(id, fields) {
    const data = db.read();
    const idx  = data.goals.findIndex(g => g.id === id);
    if (idx === -1) return null;
    data.goals[idx] = { ...data.goals[idx], ...fields };
    db.write(data);
    return data.goals[idx];
  },

  /** Delete a goal; returns true if found & deleted */
  delete(id) {
    const data = db.read();
    const len  = data.goals.length;
    data.goals = data.goals.filter(g => g.id !== id);
    db.write(data);
    return data.goals.length < len;
  },
};

module.exports = Goal;