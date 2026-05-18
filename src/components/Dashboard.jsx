import { useEffect, useState } from 'react';
import { apiGet } from '../api.js';

export default function Dashboard({ token }) {
  const [stats, setStats] = useState({ totalNotes: 0, summaries: 0, quizzes: 0 });
  const [recentNotes, setRecentNotes] = useState([]);

  useEffect(() => {
    async function fetchProgress() {
      const data = await apiGet('/notes/progress/overview', token);
      if (!data.error) {
        setStats(data);
      }
    }

    async function fetchNotes() {
      const notes = await apiGet('/notes', token);
      if (!notes.error) {
        setRecentNotes(notes.slice(-4).reverse());
      }
    }

    fetchProgress();
    fetchNotes();
  }, [token]);

  const summaryProgress = stats.totalNotes ? Math.round((stats.summaries / stats.totalNotes) * 100) : 0;
  const quizProgress = stats.totalNotes ? Math.round((stats.quizzes / stats.totalNotes) * 100) : 0;

  return (
    <div className="dashboard-grid dashboard-upgrade-grid">
      <section className="card chart-card">
        <div className="card-header">
          <div>
            <h3>Study performance</h3>
            <p>Your AI learning dashboard at a glance.</p>
          </div>
          <span className="badge">Live</span>
        </div>

        <div className="metric-row">
          <div className="metric-panel">
            <p className="metric-label">Notes uploaded</p>
            <h2>{stats.totalNotes}</h2>
          </div>
          <div className="metric-panel">
            <p className="metric-label">Summaries complete</p>
            <h2>{stats.summaries}</h2>
          </div>
          <div className="metric-panel">
            <p className="metric-label">Quizzes created</p>
            <h2>{stats.quizzes}</h2>
          </div>
        </div>

        <div className="progress-list">
          <div className="progress-item">
            <div className="progress-title">
              <span>Summary coverage</span>
              <strong>{summaryProgress}%</strong>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${summaryProgress}%` }} /></div>
          </div>
          <div className="progress-item">
            <div className="progress-title">
              <span>Quiz readiness</span>
              <strong>{quizProgress}%</strong>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${quizProgress}%` }} /></div>
          </div>
        </div>
      </section>

      <section className="card action-card">
        <div className="card-header">
          <div>
            <h3>What to do next</h3>
            <p>Recommended actions to keep your study sessions efficient.</p>
          </div>
        </div>
        <div className="action-grid">
          <div className="action-tile">
            <span className="tile-icon">⬆️</span>
            <div>
              <h4>Upload new notes</h4>
              <p>Add a fresh study document and get it ready for AI processing.</p>
            </div>
          </div>
          <div className="action-tile">
            <span className="tile-icon">📝</span>
            <div>
              <h4>Generate summary</h4>
              <p>Produce a clean, smart summary from your most important note.</p>
            </div>
          </div>
          <div className="action-tile">
            <span className="tile-icon">🧠</span>
            <div>
              <h4>Create quiz</h4>
              <p>Build quick review questions to test your mastery.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="card tips-card recent-notes-card">
        <div className="card-header">
          <div>
            <h3>Recent uploads</h3>
            <p>Open your latest notes and continue where you left off.</p>
          </div>
          <span className="badge">Latest</span>
        </div>
        {recentNotes.length === 0 ? (
          <p className="info-text">No recent uploads yet. Use the Upload page to add a note.</p>
        ) : (
          <div className="recent-notes">
            {recentNotes.map((note) => (
              <div key={note.id} className="recent-note-item">
                <div>
                  <strong>{note.title}</strong>
                  <p>{new Date(note.createdAt).toLocaleDateString()}</p>
                </div>
                <span>{note.filename}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
