-- ══════════════════════════════════════════════════
--  EduTrack — MySQL Database Setup
--  Run once:  mysql -u root -p < database.sql
-- ══════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS edutrack_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE edutrack_db;

-- ── USERS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150)  NOT NULL,
  username   VARCHAR(50)   NOT NULL UNIQUE,
  email      VARCHAR(200)  NOT NULL UNIQUE,
  password   VARCHAR(255)  NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ── STUDENTS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  fname      VARCHAR(100)  NOT NULL,
  lname      VARCHAR(100)  NOT NULL,
  sid        VARCHAR(50)   NOT NULL UNIQUE,
  age        TINYINT       DEFAULT NULL,
  email      VARCHAR(200)  DEFAULT NULL,
  dept       VARCHAR(150)  NOT NULL,
  gpa        DECIMAL(4,2)  DEFAULT NULL,
  status     ENUM('Active','Inactive','Pending') NOT NULL DEFAULT 'Active',
  added_by   INT           DEFAULT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (added_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ── SESSIONS (auto-managed by express-mysql-session) ──
CREATE TABLE IF NOT EXISTS sessions (
  session_id  VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  expires     INT(11) UNSIGNED NOT NULL,
  data        MEDIUMTEXT   CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  PRIMARY KEY (session_id)
);

SELECT 'EduTrack DB ready ✅' AS status;
