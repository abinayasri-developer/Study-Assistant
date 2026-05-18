import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../api.js';

export default function QuizPage({ token }) {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [quizText, setQuizText] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await apiGet('/notes', token);
      if (!data.error) setNotes(data);
    }
    load();
  }, [token]);

  const generateQuiz = async () => {
    if (!selectedNoteId) return;
    setLoading(true);
    setMessage('Building quiz...');
    const result = await apiPost('/ai/quiz', { noteId: selectedNoteId }, token);
    if (result.result) {
      setQuizText(result.result);
      setMessage('Quiz generated successfully.');
    } else {
      setMessage(result.error || 'Unable to generate quiz');
    }
    setLoading(false);
  };

  const quizData = (() => {
    try {
      return JSON.parse(quizText);
    } catch {
      return null;
    }
  })();

  return (
    <div className="page-grid quiz-grid">
      <section className="card notes-list-card">
        <div className="card-header">
          <div>
            <h2>Study Notes</h2>
            <p>Choose a note to generate an intelligent quiz.</p>
          </div>
          <span className="badge">{notes.length}</span>
        </div>
        <div className="note-list">
          {notes.length === 0 && <p className="info-text">No notes found. Upload a note first.</p>}
          {notes.map((note) => (
            <button
              key={note.id}
              className={note.id.toString() === selectedNoteId?.toString() ? 'note-card selected' : 'note-card'}
              onClick={() => setSelectedNoteId(note.id)}
            >
              <div>
                <strong>{note.title}</strong>
                <p>{new Date(note.createdAt).toLocaleDateString()}</p>
              </div>
              <span>Pick</span>
            </button>
          ))}
        </div>
      </section>
      <section className="card quiz-card">
        <div className="card-header">
          <div>
            <h2>Quiz Builder</h2>
            <p>Generate practice questions and review the answers right away.</p>
          </div>
          <span className="badge">Practice</span>
        </div>
        <div className="controls-row">
          <button className={loading ? 'primary-button loading' : 'primary-button'} onClick={generateQuiz} disabled={!selectedNoteId || loading}>
            {loading ? <span className="button-spinner" /> : null}
            {loading ? 'Generating...' : 'Generate Quiz'}
          </button>
        </div>
        {message && <p className="status-message">{message}</p>}
        <div className="quiz-output-card">
          {quizData ? (
            quizData.map((item, index) => (
              <div key={index} className="quiz-block">
                <div className="quiz-question-row">
                  <h4>{index + 1}. {item.question}</h4>
                  <span className="badge">Answer</span>
                </div>
                <div className="quiz-options">
                  {item.options.map((option, idx) => (
                    <span key={idx} className={option === item.answer ? 'quiz-option correct' : 'quiz-option'}>{option}</span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="placeholder-block">
              <p>Your quiz results will appear here once generated.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
