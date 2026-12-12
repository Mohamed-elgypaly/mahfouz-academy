// server.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — REST API BACKEND ENTRY POINT              ║
// ║  Node.js / Express Server with Firebase Admin Integration    ║
// ╚══════════════════════════════════════════════════════════════╝

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

// Routes imports
const authRoutes          = require('./routes/auth');
const usersRoutes         = require('./routes/users');
const teachersRoutes      = require('./routes/teachers');
const studentsRoutes      = require('./routes/students');
const classesRoutes       = require('./routes/classes');
const reviewsRoutes       = require('./routes/reviews');
const messagesRoutes      = require('./routes/messages');
const notificationsRoutes = require('./routes/notifications');
const analyticsRoutes     = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Security & Utility Middleware ─────────────────────────────
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

// CORS settings
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      const corsError = new Error('Blocked by CORS policy');
      corsError.status = 403;
      callback(corsError);
    }
  },
  credentials: true,
}));

// Request logger
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 mins
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  message: { error: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ── Status/Health Endpoint ────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ── Mounting Express API Routes ──────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/teachers', teachersRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/analytics', analyticsRoutes);

// ── Global Error Handling Middleware ──────────────────────────
app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Unhandled Server Exception:', err.stack);
  }
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';
  res.status(statusCode).json({ error: message });
});

// ── Starting Server ──────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n🚀 ===================================================`);
    console.log(`📡 Mahfouz Academy Backend REST API active on port ${PORT}`);
    console.log(`🌐 Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`=======================================================\n`);
  });
}

module.exports = app;
