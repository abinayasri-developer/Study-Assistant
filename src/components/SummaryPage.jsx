import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../api.js';
import jsPDF from 'jspdf';

export default function SummaryPage({ token }) {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [noteDetail, setNoteDetail] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchNotes() {
      const data = await apiGet('/notes', token);
      if (!data.error) setNotes(data);
    }
    fetchNotes();
  }, [token]);

  useEffect(() => {
    if (!selectedNoteId) return;
    async function fetchDetail() {
      const detail = await apiGet(`/notes/${selectedNoteId}`, token);
      if (!detail.error) setNoteDetail(detail);
    }
    fetchDetail();
  }, [selectedNoteId, token]);

  const generateSummary = async () => {
    if (!selectedNoteId) return;
    setLoading(true);
    setMessage('Generating summary...');
    const result = await apiPost('/ai/summary', { noteId: selectedNoteId }, token);
    if (result.result) {
      setNoteDetail((prev) => ({ ...prev, summary: result.result }));
      setMessage('Summary created successfully.');
    } else {
      setMessage(result.error || 'Unable to generate summary');
    }
    setLoading(false);
  };

  const generateQuestions = async () => {
    if (!selectedNoteId) return;
    setLoading(true);
    setMessage('Generating questions...');
    const result = await apiPost('/ai/questions', { noteId: selectedNoteId }, token);
    if (result.result) {
      setNoteDetail((prev) => ({ ...prev, questions: result.result }));
      setMessage('Questions generated successfully.');
    } else {
      setMessage(result.error || 'Unable to generate questions');
    }
    setLoading(false);
  };

  const downloadSummary = () => {
    if (!noteDetail?.summary) return;
    const pdf = new jsPDF({ unit: 'pt', format: 'letter' });
    const lines = pdf.splitTextToSize(noteDetail.summary, 520);
    pdf.text(lines, 40, 60);
    pdf.save(`${noteDetail.title || 'summary'}.pdf`);
  };

  return (
    <div className="page-grid summary-grid">
      <section className="card notes-list-card">
        <div className="card-header">
          <div>
            <h2>My Notes</h2>
            <p>Select the note you want to summarize or quiz.</p>
          </div>
          <span className="badge">{notes.length}</span>
        </div>
        <div className="note-list">
          {notes.length === 0 && <p className="info-text">No notes uploaded yet. Upload one from the Upload page.</p>}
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
              <span>Open</span>
            </button>
          ))}
        </div>
      </section>
      <section className="card summary-card">
        <div className="card-header">
          <div>
            <h2>Summary & Questions</h2>
            <p>Generate concise summaries and important review questions in one place.</p>
          </div>
          <span className="badge">AI-assisted</span>
        </div>
        <div className="controls-row">
          <button className={loading ? 'secondary-button loading' : 'secondary-button'} onClick={generateSummary} disabled={!selectedNoteId || loading}>
            {loading ? <span className="button-spinner" /> : null}
            Summary
          </button>
          <button className={loading ? 'secondary-button loading' : 'secondary-button'} onClick={generateQuestions} disabled={!selectedNoteId || loading}>
            {loading ? <span className="button-spinner" /> : null}
            Questions
          </button>
          <button className="secondary-button" onClick={downloadSummary} disabled={!noteDetail?.summary}>Download PDF</button>
        </div>
        {message && <p className="status-message">{message}</p>}
        <div className="note-detail-block">
          <div className="note-meta">
            <div>
              <span className="label">Selected note</span>
              <h3>{noteDetail?.title || 'Select a note to get started'}</h3>
            </div>
            <div className="meta-badges">
              <span>{noteDetail?.createdAt ? new Date(noteDetail.createdAt).toLocaleDateString() : '—'}</span>
            </div>
          </div>
          <div className="note-section note-summary-block">
            <h4>Summary</h4>
            <p>{noteDetail?.summary || 'No summary available yet.'}</p>
          </div>
          <div className="note-section note-questions-block">
            <h4>Important Questions</h4>
            <pre>{noteDetail?.questions || 'No questions available yet.'}</pre>
          </div>
        </div>
      </section>
    </div>
  );
}
