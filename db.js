const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.join(__dirname, 'data', 'app.db');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open database', err);
  } else {
    console.log('Connected to local SQLite database');
  }
});

// Create tables if they do not exist
const initSql = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  password TEXT,
  createdAt TEXT
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER,
  title TEXT,
  filename TEXT,
  content TEXT,
  summary TEXT,
  questions TEXT,
  quiz TEXT,
  createdAt TEXT,
  updatedAt TEXT,
  FOREIGN KEY(userId) REFERENCES users(id)
);
`;

db.exec(initSql, (err) => {
  if (err) {
    console.error('Error creating tables', err);
  }
});

module.exports = db;
