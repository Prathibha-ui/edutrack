// routes/auth.js

const express  = require('express');
const bcrypt   = require('bcryptjs');
const db       = require('../config/db');
const router   = express.Router();

// ── Username generator: EDU#### ──────────────
async function genUsername() {
  let username, exists;
  do {
    username = 'EDU' + Math.floor(1000 + Math.random() * 9000);
    const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    exists = rows.length > 0;
  } while (exists);
  return username;
}

// ══════════════════════════════════════════════
//  POST /api/auth/register
// ══════════════════════════════════════════════
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'All fields are required.' });

  if (password.length < 6)
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

  try {
    // Check email already used
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0)
      return res.status(409).json({ success: false, message: 'Email already registered. Please login.' });

    const username = await genUsername();
    const hashed  = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)',
      [name.trim(), username, email.trim().toLowerCase(), hashed]
    );

    res.status(201).json({
      success:  true,
      message:  'Account created!',
      username,                       // send back so frontend can show it
      userId:   result.insertId
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// ══════════════════════════════════════════════
//  POST /api/auth/login
// ══════════════════════════════════════════════
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ success: false, message: 'Username and password are required.' });

  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE username = ? LIMIT 1',
      [username.trim()]
    );

    if (rows.length === 0)
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });

    const user  = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match)
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });

    // ── Save to session ──
    req.session.userId   = user.id;
    req.session.username = user.username;
    req.session.name     = user.name;
    req.session.email    = user.email;

    res.json({
      success: true,
      user: {
        id:       user.id,
        name:     user.name,
        username: user.username,
        email:    user.email
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ══════════════════════════════════════════════
//  POST /api/auth/logout
// ══════════════════════════════════════════════
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ success: false, message: 'Logout failed.' });
    res.clearCookie('edutrack.sid');
    res.json({ success: true });
  });
});

// ══════════════════════════════════════════════
//  GET /api/auth/me  — check active session
// ══════════════════════════════════════════════
router.get('/me', (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ success: false, message: 'Not logged in.' });

  res.json({
    success: true,
    user: {
      id:       req.session.userId,
      name:     req.session.name,
      username: req.session.username,
      email:    req.session.email
    }
  });
});

// ══════════════════════════════════════════════
//  PUT /api/auth/change-password
// ══════════════════════════════════════════════
router.put('/change-password', async (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ success: false, message: 'Not logged in.' });

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword)
    return res.status(400).json({ success: false, message: 'Both fields required.' });

  if (newPassword.length < 6)
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.session.userId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found.' });

    const user  = rows[0];
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, user.id]);

    res.json({ success: true, message: 'Password updated.' });

  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
