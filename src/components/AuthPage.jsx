import { useState } from 'react';
import { apiPost } from '../api.js';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const isValid = email && password && (mode === 'login' || username);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      setMessage('Please complete all required fields.');
      return;
    }
    const path = mode === 'login' ? '/auth/login' : '/auth/signup';
    const payload = mode === 'login' ? { email, password } : { username, email, password };
    const result = await apiPost(path, payload);
    if (result.token) {
      onAuthSuccess(result);
    } else {
      setMessage(result.error || 'Unable to authenticate');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-panel">
        <div className="auth-splash">
          <div className="auth-brand">AI Study</div>
          <h2>Build smarter study habits</h2>
          <p>Upload notes, generate summaries, create quizzes, and track progress with a beautiful learning dashboard.</p>
        </div>
        <div className="auth-form">
          <h2>{mode === 'login' ? 'Login' : 'Create Account'}</h2>
          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <label>
                Username
                <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter username" />
              </label>
            )}
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
            </label>
            <button type="submit" className="primary-button" disabled={!isValid}>
              {mode === 'login' ? 'Login' : 'Sign up'}
            </button>
          </form>
          {message && <p className="form-error">{message}</p>}
          <div className="toggle-row">
            <span>{mode === 'login' ? 'New here?' : 'Already a member?'}</span>
            <button className="link-button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }}>
              {mode === 'login' ? 'Create account' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
