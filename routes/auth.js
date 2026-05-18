const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

router.post('/signup', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();

  const statement = db.prepare('INSERT INTO users (username, email, password, createdAt) VALUES (?, ?, ?, ?)');
  statement.run(username, email, hashedPassword, createdAt, function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Username or email already exists' });
      }
      return res.status(500).json({ error: 'Database error' });
    }
    const token = jwt.sign({ id: this.lastID, username, email }, process.env.JWT_SECRET || 'local_dev_secret', {
      expiresIn: '7d',
    });
    res.json({ token, user: { id: this.lastID, username, email } });
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const passwordMatches = bcrypt.compareSync(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, process.env.JWT_SECRET || 'local_dev_secret', {
      expiresIn: '7d',
    });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
  });
});

module.exports = router;
