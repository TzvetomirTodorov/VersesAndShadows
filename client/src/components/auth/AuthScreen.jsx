// ─── Auth Screen ─────────────────────────────────────────────────
// Login and registration form with the Verses & Shadows branding.
// Matches the atmospheric, literary aesthetic of the app.
// ─────────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const { dark, toggle } = useTheme();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [penName, setPenName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (mode === 'register' && !penName.trim()) {
      setError('Please enter your pen name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await register(username, password, penName, email || undefined);
      } else {
        await login(username, password);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-screen">
      {/* Theme toggle in corner */}
      <button
        onClick={toggle}
        className="auth-theme-toggle"
        aria-label="Toggle theme"
      >
        {dark ? '☀' : '🌙'}
      </button>

      <div className="auth-container animate-enter">
        {/* Branding */}
        <div className="auth-brand">
          <h1 className="auth-title">Verses & Shadows</h1>
          <p className="auth-subtitle">A Poetry Journal</p>
          <div className="divider" />
        </div>

        {/* Form Card */}
        <div className="auth-card">
          {/* Tab toggle */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Join
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group animate-enter">
                  <label className="label">Pen Name</label>
                  <input
                    value={penName}
                    onChange={(e) => setPenName(e.target.value)}
                    placeholder="Your poetic identity..."
                  />
                </div>
                <div className="form-group animate-enter">
                  <label className="label">Email (optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="For account recovery..."
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="label">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username..."
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label className="label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary auth-submit"
            >
              {loading ? '...' : mode === 'login' ? 'Enter the Journal' : 'Begin Your Journey'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .auth-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          position: relative;
        }
        .auth-theme-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 10;
          background: none;
          border: 1px solid var(--border-default);
          border-radius: 50%;
          width: 40px;
          height: 40px;
          cursor: pointer;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-accent);
          transition: all 0.3s ease;
        }
        .auth-theme-toggle:hover {
          border-color: var(--border-strong);
        }
        .auth-container {
          width: 100%;
          max-width: 420px;
          position: relative;
          z-index: 1;
        }
        .auth-brand {
          text-align: center;
          margin-bottom: 36px;
        }
        .auth-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.2rem, 6vw, 3rem);
          font-weight: 300;
          letter-spacing: 0.08em;
          color: var(--text-accent);
        }
        .auth-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          letter-spacing: 0.15em;
          margin-top: 8px;
          text-transform: uppercase;
        }
        .auth-card {
          background: var(--bg-glass);
          backdrop-filter: blur(20px);
          border: 1px solid var(--border-default);
          border-radius: 12px;
          padding: 32px 28px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .auth-tabs {
          display: flex;
          gap: 0;
          margin-bottom: 28px;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid var(--border-default);
        }
        .auth-tab {
          flex: 1;
          padding: 10px 0;
          border: none;
          cursor: pointer;
          font-family: 'Source Serif 4', serif;
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          background: transparent;
          color: var(--text-muted);
          transition: all 0.3s ease;
        }
        .auth-tab.active {
          background: rgba(212, 160, 80, 0.15);
          color: var(--text-accent);
        }
        .form-group {
          margin-bottom: 16px;
        }
        .auth-error {
          color: var(--danger);
          font-size: 0.85rem;
          text-align: center;
          margin-bottom: 16px;
        }
        .auth-submit {
          width: 100%;
          padding: 14px;
          font-size: 1.05rem;
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
}
