// routes/students.js — Student CRUD

const express = require('express');
const db      = require('../config/db');
const router  = express.Router();

// ── Auth guard ───────────────────────────────
function requireAuth(req, res, next) {
  if (!req.session.userId)
    return res.status(401).json({ success: false, message: 'Login required.' });
  next();
}

// ══════════════════════════════════════════════
//  GET /api/students?q=searchterm
//  Lists all students; optional linear search
// ══════════════════════════════════════════════
router.get('/', requireAuth, async (req, res) => {
  const q = (req.query.q || '').trim();

  try {
    let sql    = 'SELECT * FROM students ORDER BY created_at DESC';
    let params = [];

    if (q) {
      // ── LINEAR SEARCH: full table scan with LIKE ──
      sql    = `SELECT * FROM students
                WHERE fname LIKE ? OR lname LIKE ?
                   OR CONCAT(fname,' ',lname) LIKE ?
                   OR sid   LIKE ?
                   OR dept  LIKE ?
                   OR email LIKE ?
                   OR status LIKE ?
                ORDER BY created_at DESC`;
      const w = `%${q}%`;
      params = [w, w, w, w, w, w, w];
    }

    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows, total: rows.length });

  } catch (err) {
    console.error('GET /students:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch students.' });
  }
});

// ══════════════════════════════════════════════
//  POST /api/students — Add student
// ══════════════════════════════════════════════
router.post('/', requireAuth, async (req, res) => {
  const { fname, lname, sid, age, email, dept, gpa, status } = req.body;

  if (!fname || !lname)
    return res.status(400).json({ success: false, message: 'First and last name are required.' });
  if (!sid)
    return res.status(400).json({ success: false, message: 'Student ID is required.' });
  if (!dept)
    return res.status(400).json({ success: false, message: 'Department is required.' });

  const numAge = age  ? parseInt(age)   : null;
  const numGpa = gpa  ? parseFloat(gpa) : null;

  if (numGpa !== null && (numGpa < 0 || numGpa > 10))
    return res.status(400).json({ success: false, message: 'GPA must be between 0 and 10.' });

  try {
    // Duplicate student ID check (linear search in DB)
    const [dup] = await db.query('SELECT id FROM students WHERE sid = ?', [sid.trim()]);
    if (dup.length > 0)
      return res.status(409).json({ success: false, message: 'Student ID already exists.' });

    const [result] = await db.query(
      `INSERT INTO students (fname, lname, sid, age, email, dept, gpa, status, added_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fname.trim(), lname.trim(), sid.trim().toUpperCase(),
        numAge, email?.trim() || null, dept,
        numGpa, status || 'Active', req.session.userId
      ]
    );

    const [newRow] = await db.query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Student added.', data: newRow[0] });

  } catch (err) {
    console.error('POST /students:', err);
    res.status(500).json({ success: false, message: 'Failed to add student.' });
  }
});

// ══════════════════════════════════════════════
//  DELETE /api/students/:id
// ══════════════════════════════════════════════
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [id]);
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Student not found.' });

    await db.query('DELETE FROM students WHERE id = ?', [id]);
    res.json({ success: true, message: `${rows[0].fname} ${rows[0].lname} deleted.` });

  } catch (err) {
    console.error('DELETE /students:', err);
    res.status(500).json({ success: false, message: 'Failed to delete student.' });
  }
});

// ══════════════════════════════════════════════
//  PUT /api/students/:id — Update student
// ══════════════════════════════════════════════
router.put('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { fname, lname, age, email, dept, gpa, status } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [id]);
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Student not found.' });

    const numAge = age  ? parseInt(age)   : null;
    const numGpa = gpa  ? parseFloat(gpa) : null;

    await db.query(
      `UPDATE students
       SET fname=?, lname=?, age=?, email=?, dept=?, gpa=?, status=?
       WHERE id=?`,
      [
        fname || rows[0].fname,
        lname || rows[0].lname,
        numAge, email || null,
        dept  || rows[0].dept,
        numGpa, status || rows[0].status,
        id
      ]
    );

    const [updated] = await db.query('SELECT * FROM students WHERE id = ?', [id]);
    res.json({ success: true, message: 'Student updated.', data: updated[0] });

  } catch (err) {
    console.error('PUT /students:', err);
    res.status(500).json({ success: false, message: 'Failed to update student.' });
  }
});

// ══════════════════════════════════════════════
//  GET /api/students/stats — Dashboard numbers
// ══════════════════════════════════════════════
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const [[{ total }]]   = await db.query('SELECT COUNT(*) as total FROM students');
    const [[{ active }]]  = await db.query("SELECT COUNT(*) as active FROM students WHERE status='Active'");
    const [[{ depts }]]   = await db.query('SELECT COUNT(DISTINCT dept) as depts FROM students');
    const [[{ avg_gpa }]] = await db.query('SELECT ROUND(AVG(gpa),1) as avg_gpa FROM students WHERE gpa IS NOT NULL');

    res.json({ success: true, stats: { total, active, depts, avg_gpa: avg_gpa || 0 } });
  } catch (err) {
    console.error('GET /students/stats:', err);
    res.status(500).json({ success: false, message: 'Failed to get stats.' });
  }
});

module.exports = router;
