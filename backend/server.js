/* ═══════════════════════════════════════════════════════════════
   server.js  —  Goal Tracker API Entry Point
   Stack: Express · bcryptjs · jsonwebtoken · JSON file DB
═══════════════════════════════════════════════════════════════ */
const express      = require('express');
const cors         = require('cors');
const errorHandler = require('./middleware/errorHandler');

const authRoutes     = require('./routes/auth');
const goalRoutes     = require('./routes/goals');
const activityRoutes = require('./routes/activity');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Global Middleware ────────────────────────────────────────
app.use(cors({
  origin: '*',          // In production, lock this to your frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (dev-friendly)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/goals',    goalRoutes);
app.use('/api/activity', activityRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ── Central Error Handler (must be last) ────────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ◈ Goal Tracker API running → http://localhost:${PORT}`);
  console.log(`  ◈ Health check            → http://localhost:${PORT}/api/health\n`);
});