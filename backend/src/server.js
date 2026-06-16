require('dotenv').config();
const express    = require('express');
const helmet     = require('helmet');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
const morgan     = require('morgan');
const logger     = require('./utils/logger');
const supabase   = require('./utils/supabase');

const app = express();

// ── Security ──────────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

// ── Rate Limiting ─────────────────────────────────────────────────────────
app.use('/api/', rateLimit({ windowMs: 15*60*1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', rateLimit({ windowMs: 15*60*1000, max: 20 }));
app.use('/api/ai',   rateLimit({ windowMs: 60*60*1000, max: 30 }));

// ── Body Parsing ──────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// ── Health Check ──────────────────────────────────────────────────────────
app.get('/health', async (_req, res) => {
  // Ping Supabase to confirm DB connection
  const { error } = await supabase.from('users').select('id').limit(1);
  res.json({
    status: error ? 'DB_ERROR' : 'OK',
    db: error ? error.message : 'Supabase connected',
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',          require('./routes/auth.routes'));
app.use('/api/events',        require('./routes/event.routes'));
app.use('/api/gifts',         require('./routes/gift.routes'));
app.use('/api/guests',        require('./routes/guest.routes'));
app.use('/api/subscriptions', require('./routes/subscription.routes'));
app.use('/api/family',        require('./routes/family.routes'));
app.use('/api/analytics',     require('./routes/analytics.routes'));
app.use('/api/ai',            require('./routes/ai.routes'));
app.use('/api/admin',         require('./routes/admin.routes'));

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// ── Global Error Handler ──────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  logger.error(`${req.method} ${req.originalUrl} — ${err.message}`);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ── Start Server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`🚀 GiftBook API on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  logger.info(`🗄️  Database: Supabase (${process.env.SUPABASE_URL})`);
});

module.exports = app;
