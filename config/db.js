// config/db.js — MySQL connection pool

require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'edutrack_db',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  charset:            'utf8mb4',
});

// Test on startup (don't exit on failure in production)
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅  MySQL connected —', process.env.DB_NAME);
    conn.release();
  } catch (err) {
    console.error('❌  MySQL connection failed:', err.message);
    // ⚠️ Removed process.exit(1) — let Vercel handle gracefully
  }
})();

module.exports = pool;
