/* ─────────────────────────────────────────────────────────────
   db/index.js  —  Tiny JSON "database" helper
   Reads & writes db/db.json synchronously to keep things simple.
───────────────────────────────────────────────────────────── */
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

/**
 * Read the entire database.
 * @returns {{ users: [], goals: [], activity: [] }}
 */
function read() {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

/**
 * Write the entire database back to disk.
 * @param {object} data
 */
function write(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { read, write };