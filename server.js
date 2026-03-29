// server.js — EduTrack Main Server
// Node.js + Express + MySQL + express-session

require('dotenv').config();

const express      = require('express');
const session      = require('express-session');
const MySQLStore   = require('express-mysql-session')(session);
const path         = require('path');

const db           = require('./config/db');
const authRoutes   = require('./routes/auth');
const studentRoutes= require('./routes/students');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Session Store (MySQL) ─────────────────────
const sessionStore = new MySQLStore({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  createDatabaseTable: true,          // auto-creates sessions table
  clearExpired:        true,
  checkExpirationInterval: 900000,    // cleanup every 15 min
  expiration: parseInt(process.env.SESSION_MAX_AGE) || 86400000,
});

app.use(session({
  name:              'edutrack.sid',
  secret:             process.env.SESSION_SECRET || 'change_me',
  store:              sessionStore,
  resave:             false,
  saveUninitialized:  false,
  cookie: {
    httpOnly: true,
    secure:   false,                  // set true when using HTTPS
    maxAge:   parseInt(process.env.SESSION_MAX_AGE) || 86400000,  // 24 hrs
  }
}));

// ── Serve Frontend ────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/students', studentRoutes);

// ── 404 for unknown API routes ────────────────
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

// ── All other routes → frontend ───────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Global Error Handler ──────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── Start ─────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🎓  EduTrack running → http://localhost:${PORT}`);
  console.log(`🗄️   Database         → ${process.env.DB_NAME}@${process.env.DB_HOST}`);
  console.log(`🔐  Session           → MySQL store`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});
