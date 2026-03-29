# 🎓 EduTrack — Student Record Manager

**Full-Stack: Node.js + Express + MySQL + Session Auth**

---

## 📁 Project Structure

```
edutrack/
├── public/
│   └── index.html        ← Frontend (HTML + CSS + JS)
├── config/
│   └── db.js             ← MySQL connection pool
├── routes/
│   ├── auth.js           ← Register, Login, Logout, Change Password
│   └── students.js       ← Add, Get, Delete, Update, Search students
├── server.js             ← Main Express server
├── database.sql          ← MySQL schema setup
├── .env                  ← Environment config (edit this!)
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### Step 1 — Install MySQL
Make sure MySQL is installed and running on your machine.

### Step 2 — Create the Database
Open your MySQL terminal and run:
```bash
mysql -u root -p < database.sql
```
This creates the `edutrack_db` database and all tables automatically.

### Step 3 — Configure `.env`
Edit the `.env` file with your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=edutrack_db
SESSION_SECRET=any_long_random_string_here
PORT=3000
```

### Step 4 — Install Dependencies
```bash
npm install
```

### Step 5 — Run the App
```bash
# Development (auto-restarts on file change)
npm run dev

# Production
npm start
```

### Step 6 — Open in Browser
```
http://localhost:3000
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET  | `/api/auth/me` | Check active session |
| PUT  | `/api/auth/change-password` | Change password |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/students` | Get all students |
| GET    | `/api/students?q=text` | Search students (linear search) |
| POST   | `/api/students` | Add new student |
| DELETE | `/api/students/:id` | Delete student |
| PUT    | `/api/students/:id` | Update student |
| GET    | `/api/students/stats` | Dashboard stats |

---

## 🧠 DSA Concepts Used
- **Array** — Student records stored as arrays in the DB result set
- **Linear Search** — Search scans all rows with `LIKE` (O(n) time)

---

## 🔐 Security Features
- Passwords hashed with **bcrypt** (10 rounds)
- Sessions stored securely in **MySQL** (not memory)
- `httpOnly` cookies prevent XSS attacks
- Session expires after **24 hours**

---

## 💡 How Registration Works
1. User fills name, email, password → clicks Sign Up
2. Server generates a unique **EDU#### username**
3. Password is **bcrypt hashed** and saved to MySQL
4. Frontend shows the generated username so user can save it
5. User logs in with **username + password**
