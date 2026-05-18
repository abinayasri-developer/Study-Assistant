const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const authMiddleware = require('../middleware/auth');
const db = require('../db');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['text/plain', 'application/pdf'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF and text files are allowed'));
  },
});

function textFromFile(filePath, mimetype) {
  return new Promise((resolve, reject) => {
    if (mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      pdfParse(dataBuffer)
        .then((data) => resolve(data.text || ''))
        .catch(reject);
    } else {
      fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) return reject(err);
        resolve(data);
      });
    }
  });
}

router.post('/upload', authMiddleware, upload.single('note'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const textContent = await textFromFile(req.file.path, req.file.mimetype);
    const createdAt = new Date().toISOString();
    const title = req.body.title || req.file.originalname;

    const statement = db.prepare(
      'INSERT INTO notes (userId, title, filename, content, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)'
    );
    statement.run(req.user.id, title, req.file.filename, textContent, createdAt, createdAt, function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to save note' });
      }
      res.json({ noteId: this.lastID, title, filename: req.file.filename });
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to parse uploaded file', message: error.message });
  }
});

router.get('/', authMiddleware, (req, res) => {
  db.all('SELECT id, title, filename, createdAt, updatedAt FROM notes WHERE userId = ?', [req.user.id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch notes' });
    }
    res.json(rows);
  });
});

router.get('/:id', authMiddleware, (req, res) => {
  db.get('SELECT * FROM notes WHERE id = ? AND userId = ?', [req.params.id, req.user.id], (err, note) => {
    if (err) {
      return res.status(500).json({ error: 'Database failure' });
    }
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json(note);
  });
});

router.get('/progress/overview', authMiddleware, (req, res) => {
  db.get(
    'SELECT COUNT(*) AS totalNotes, SUM(CASE WHEN summary IS NOT NULL THEN 1 ELSE 0 END) AS summaries, SUM(CASE WHEN quiz IS NOT NULL THEN 1 ELSE 0 END) AS quizzes FROM notes WHERE userId = ?',
    [req.user.id],
    (err, stats) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to calculate progress' });
      }
      res.json({ totalNotes: stats.totalNotes || 0, summaries: stats.summaries || 0, quizzes: stats.quizzes || 0 });
    }
  );
});

module.exports = router;
