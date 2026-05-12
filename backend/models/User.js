/* ─────────────────────────────────────────────────────────────
   models/User.js
   Provides static helper methods for user records in db.json.
   Schema per user:
     { id, name, email, password, createdAt }
───────────────────────────────────────────────────────────── */
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const User = {
  /** Return all users */
  all() {
    return db.read().users;
  },

  /** Find a user by id */
  findById(id) {
    return db.read().users.find(u => u.id === id) || null;
  },

  /** Find a user by email (case-insensitive) */
  findByEmail(email) {
    return db.read().users.find(
      u => u.email.toLowerCase() === email.toLowerCase()
    ) || null;
  },

  /** Create and persist a new user; returns the saved record */
  create({ name, email, password }) {
    const data = db.read();
    const user = {
      id:        uuidv4(),
      name,
      email:     email.toLowerCase(),
      password,          // already hashed by the controller
      createdAt: new Date().toISOString(),
    };
    data.users.push(user);
    db.write(data);
    return user;
  },

  /** Return a safe (no-password) view of a user */
  toPublic(user) {
    const { password, ...pub } = user;
    return pub;
  },
};

module.exports = User;