import { useEffect, useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import UploadPage from './components/UploadPage.jsx';
import SummaryPage from './components/SummaryPage.jsx';
import QuizPage from './components/QuizPage.jsx';
import DarkModeToggle from './components/DarkModeToggle.jsx';

const pages = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'upload', label: 'Upload', icon: '📤' },
  { id: 'summary', label: 'Summary', icon: '📝' },
  { id: 'quiz', label: 'Quiz', icon: '🧠' },
];

function App() {
  const [user] = useState({ username: 'Learner', email: 'you@study.app' });
  const [page, setPage] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('study_dark') === 'true');

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('study_dark', darkMode);
  }, [darkMode]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-logo">AI</div>
          <div>
            <h2>Study Assistant</h2>
            <p>AI-powered learning hub</p>
          </div>
        </div>
        <div className="profile-card">
          <div className="profile-top">
            <span className="profile-tag">Pro</span>
            <span className="profile-name">{user.username}</span>
          </div>
          <p>{user.email}</p>
        </div>
        <nav className="sidebar-nav">
          {pages.map(({ id, label, icon }) => (
            <button
              key={id}
              className={page === id ? 'nav-button active' : 'nav-button'}
              onClick={() => setPage(id)}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="main-panel">
        <header className="topbar">
          <div>
            <h1>Welcome back, {user?.username || 'Student'}.</h1>
            <p className="subtitle">Choose your next step and keep your study streak going.</p>
          </div>
          <div className="header-actions">
            <button className="ghost-button">Streak: 5 days</button>
            <DarkModeToggle value={darkMode} onToggle={() => setDarkMode((prev) => !prev)} />
          </div>
        </header>

        <main className="page-content">
          {page === 'dashboard' && <Dashboard />}
          {page === 'upload' && <UploadPage />}
          {page === 'summary' && <SummaryPage />}
          {page === 'quiz' && <QuizPage />}
        </main>
      </div>
    </div>
  );
}

export default App;
