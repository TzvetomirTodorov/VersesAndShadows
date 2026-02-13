// ─── Header Component ────────────────────────────────────────────
// Sticky header with the app title, navigation tabs, theme toggle,
// compose button, and user dropdown. Responsive for mobile.
// ─────────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Header({ currentView, onNavigate, onCompose, stats }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="vs-header">
        <div className="header-left">
          <h1 className="header-title" onClick={() => onNavigate('gallery')}>
            Verses & Shadows
          </h1>
          <span className="header-penname">{user?.penName}'s Journal</span>
        </div>

        <div className="header-actions">
          <button onClick={toggle} className="theme-toggle" aria-label="Toggle theme">
            {dark ? '☀' : '🌙'}
          </button>

          <button onClick={onCompose} className="btn btn-primary compose-btn">
            <span className="compose-icon">+</span>
            <span className="compose-label">Compose</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="mobile-menu-btn"
            aria-label="Menu"
          >
            ☰
          </button>

          <button onClick={logout} className="btn btn-secondary logout-btn">
            Sign Out
          </button>
        </div>
      </header>

      {/* Nav tabs */}
      <nav className="vs-nav">
        <div className="nav-tabs">
          {[
            { id: 'gallery', label: 'My Poems' },
            { id: 'showcase', label: 'Showcase' },
            { id: 'stats', label: 'Dashboard' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`nav-tab ${currentView === tab.id ? 'active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {stats && (
          <div className="nav-stats">
            <span>{stats.total_poems || 0} poems</span>
            <span>{Number(stats.total_words || 0).toLocaleString()} words</span>
          </div>
        )}
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="mobile-overlay animate-enter">
          <button onClick={() => setMobileMenuOpen(false)} className="mobile-close">✕</button>
          <div className="mobile-penname">{user?.penName}</div>
          {['gallery', 'showcase', 'stats'].map((v) => (
            <button key={v} onClick={() => { onNavigate(v); setMobileMenuOpen(false); }}
              className="mobile-nav-item">
              {v === 'gallery' ? 'My Poems' : v === 'showcase' ? 'Showcase' : 'Dashboard'}
            </button>
          ))}
          <div className="divider" />
          <button onClick={() => { logout(); setMobileMenuOpen(false); }}
            className="btn btn-secondary">Sign Out</button>
        </div>
      )}

      <style>{`
        .vs-header {
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-subtle);
          background: var(--bg-glass);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .header-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(1.1rem, 3vw, 1.4rem);
          font-weight: 300;
          color: var(--text-accent);
          letter-spacing: 0.06em;
          cursor: pointer;
          margin: 0;
        }
        .header-penname {
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .theme-toggle {
          background: none;
          border: 1px solid var(--border-default);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          color: var(--text-accent);
          transition: all 0.3s ease;
        }
        .compose-btn {
          padding: 8px 16px;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .compose-icon {
          font-size: 1.1rem;
          line-height: 1;
        }
        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          font-size: 1.2rem;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 8px;
        }
        .logout-btn {
          padding: 8px 12px;
          font-size: 0.75rem;
        }
        .vs-nav {
          padding: 12px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-subtle);
          overflow-x: auto;
        }
        .nav-tabs {
          display: flex;
          gap: 0;
        }
        .nav-tab {
          padding: 8px 20px;
          border: none;
          cursor: pointer;
          font-family: 'Source Serif 4', serif;
          font-size: 0.85rem;
          letter-spacing: 0.06em;
          background: transparent;
          color: var(--text-muted);
          border-bottom: 2px solid transparent;
          transition: all 0.3s ease;
        }
        .nav-tab.active {
          color: var(--text-accent);
          border-bottom-color: var(--text-accent);
        }
        .nav-stats {
          display: flex;
          gap: 16px;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .mobile-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: var(--bg-glass);
          backdrop-filter: blur(20px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 24px;
        }
        .mobile-close {
          position: absolute;
          top: 20px;
          right: 20px;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--text-secondary);
        }
        .mobile-penname {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1rem;
          color: var(--text-muted);
        }
        .mobile-nav-item {
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Source Serif 4', serif;
          font-size: 1.1rem;
          color: var(--text-secondary);
          transition: color 0.3s;
        }
        .mobile-nav-item:hover {
          color: var(--text-accent);
        }
        @media (max-width: 640px) {
          .header-penname, .logout-btn, .compose-label { display: none; }
          .mobile-menu-btn { display: block; }
          .nav-stats { display: none; }
        }
      `}</style>
    </>
  );
}
