const express = require('express');
const { OpenAI } = require('openai');
const authMiddleware = require('../middleware/auth');
const db = require('../db');

const router = express.Router();
const openaiKey = process.env.OPENAI_API_KEY;
const client = openaiKey ? new OpenAI({ apiKey: openaiKey }) : null;

function fallbackSummary(text) {
  const sentences = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 4).join(' ');
}

function fallbackQuestions(text) {
  const sentences = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).filter(Boolean);
  const questions = sentences.slice(0, 5).map((sentence, index) => {
    return `What is the main idea of sentence ${index + 1}?`;
  });
  return questions;
}

function fallbackQuiz(text) {
  const sentences = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 4).map((sentence, index) => ({
    question: `Based on the notes, what best describes sentence ${index + 1}?`,
    options: [
      sentence.slice(0, 50),
      'A different summary concept',
      'An unrelated idea',
      'A broad topic',
    ],
    answer: sentence.slice(0, 50),
  }));
}

async function createOpenAIResponse(prompt) {
  if (!client) {
    return null;
  }
  const completion = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: prompt,
    max_tokens: 500,
  });
  return completion.output_text || completion.output[0]?.content?.[0]?.text || null;
}

async function processAI(req, res, type) {
  const { noteId } = req.body;
  if (!noteId) {
    return res.status(400).json({ error: 'noteId is required' });
  }
  db.get('SELECT * FROM notes WHERE id = ? AND userId = ?', [noteId, req.user.id], async (err, note) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const text = note.content || '';
    if (!text) {
      return res.status(400).json({ error: 'Note has no text content' });
    }

    try {
      let result;
      if (client) {
        let prompt;
        switch (type) {
          case 'summary':
            prompt = `Please summarize the following study notes in a simple, clean paragraph without adding new facts:\n\n${text}`;
            break;
          case 'questions':
            prompt = `Generate 5 important study questions from these notes, each on its own line:\n\n${text}`;
            break;
          case 'quiz':
            prompt = `Create 4 multiple-choice questions from these notes. Provide the output in JSON array form like [{ \"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"answer\": \"A\" }]`;
            break;
          default:
            prompt = text;
        }
        const response = await createOpenAIResponse(prompt);
        result = response || 'AI integration is not available, using fallback engine.';
      }
      if (!result) {
        if (type === 'summary') result = fallbackSummary(text);
        else if (type === 'questions') result = fallbackQuestions(text).join('\n');
        else if (type === 'quiz') result = JSON.stringify(fallbackQuiz(text), null, 2);
      }

      const updates = {};
      if (type === 'summary') updates.summary = result;
      if (type === 'questions') updates.questions = result;
      if (type === 'quiz') updates.quiz = result;
      updates.updatedAt = new Date().toISOString();

      const updateSQL = `UPDATE notes SET ${type} = ?, updatedAt = ? WHERE id = ?`;
      db.run(updateSQL, [result, updates.updatedAt, noteId], (updateErr) => {
        if (updateErr) {
          return res.status(500).json({ error: 'Failed to save AI result' });
        }
        res.json({ noteId, result });
      });
    } catch (e) {
      res.status(500).json({ error: 'AI processing failed', message: e.message });
    }
  });
}

router.post('/summary', authMiddleware, (req, res) => processAI(req, res, 'summary'));
router.post('/questions', authMiddleware, (req, res) => processAI(req, res, 'questions'));
router.post('/quiz', authMiddleware, (req, res) => processAI(req, res, 'quiz'));

module.exports = router;
