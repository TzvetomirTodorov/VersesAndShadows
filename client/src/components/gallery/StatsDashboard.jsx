// ─── Stats Dashboard Component ───────────────────────────────────
// Displays writing statistics: total poems, words, drafts vs
// published, category breakdown, mood distribution.
// Provides a bird's-eye view of your poetic journey.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { poemsAPI } from '../../services/api';

export default function StatsDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    poemsAPI.getStats()
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="stats-loading">
        Loading your writing journey...
      </div>
    );
  }

  if (!stats) return null;

  const totalPoems = parseInt(stats.total_poems) || 0;
  const published = parseInt(stats.published) || 0;
  const drafts = parseInt(stats.drafts) || 0;
  const favorites = parseInt(stats.favorites) || 0;
  const totalWords = parseInt(stats.total_words) || 0;
  const totalLines = parseInt(stats.total_lines) || 0;
  const avgWords = totalPoems > 0 ? Math.round(totalWords / totalPoems) : 0;

  return (
    <div className="stats-wrapper animate-enter">
      <h2 className="stats-heading">Your Writing Journey</h2>

      {/* Overview cards */}
      <div className="stats-grid">
        <StatBox label="Total Poems" value={totalPoems} />
        <StatBox label="Published" value={published} />
        <StatBox label="Drafts" value={drafts} />
        <StatBox label="Favorites" value={favorites} accent />
        <StatBox label="Total Words" value={totalWords.toLocaleString()} />
        <StatBox label="Total Lines" value={totalLines.toLocaleString()} />
        <StatBox label="Avg Words/Poem" value={avgWords} />
        <StatBox
          label="Writing Since"
          value={stats.first_poem_date
            ? new Date(stats.first_poem_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            : '—'
          }
        />
      </div>

      {/* Category breakdown */}
      {stats.categories && stats.categories.length > 0 && (
        <div className="stats-section">
          <h3 className="stats-section-title">By Category</h3>
          <div className="stats-bars">
            {stats.categories.map((cat) => {
              const count = parseInt(cat.count) || 0;
              const pct = totalPoems > 0 ? (count / totalPoems) * 100 : 0;
              return (
                <div key={cat.slug} className="stats-bar-row">
                  <div className="bar-label">
                    <span>{cat.icon} {cat.label}</span>
                    <span className="bar-count">{count}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.max(pct, 2)}%`, background: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mood breakdown */}
      {stats.moods && stats.moods.length > 0 && (
        <div className="stats-section">
          <h3 className="stats-section-title">By Mood</h3>
          <div className="mood-chips">
            {stats.moods.map((m) => (
              <span key={m.mood} className="mood-chip">
                {m.mood} <strong>{m.count}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .stats-wrapper {
          max-width: 760px;
          margin: 0 auto;
          padding: 24px 20px 60px;
        }
        .stats-loading {
          text-align: center;
          padding: 60px 20px;
          font-family: 'Source Serif 4', serif;
          color: var(--text-muted);
          animation: pulse 1.5s infinite;
        }
        .stats-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.8rem;
          font-weight: 300;
          color: var(--text-accent);
          margin-bottom: 32px;
          text-align: center;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 12px;
          margin-bottom: 40px;
        }
        .stat-box {
          padding: 20px 16px;
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          text-align: center;
          background: var(--bg-secondary);
          transition: all 0.3s ease;
        }
        .stat-box:hover {
          border-color: var(--border-default);
          background: var(--bg-elevated);
        }
        .stat-value {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.6rem;
          font-weight: 500;
          color: var(--text-primary);
          display: block;
          margin-bottom: 4px;
        }
        .stat-value.accent {
          color: var(--text-accent);
        }
        .stat-label {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-muted);
        }
        .stats-section {
          margin-bottom: 32px;
        }
        .stats-section-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.2rem;
          font-weight: 400;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }
        .stats-bars {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .stats-bar-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .bar-label {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .bar-count {
          color: var(--text-muted);
          font-size: 0.75rem;
        }
        .bar-track {
          height: 6px;
          background: var(--border-subtle);
          border-radius: 3px;
          overflow: hidden;
        }
        .bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.8s ease-out;
          opacity: 0.7;
        }
        .mood-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .mood-chip {
          padding: 6px 14px;
          border: 1px solid var(--border-subtle);
          border-radius: 16px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-style: italic;
        }
        .mood-chip strong {
          color: var(--text-accent);
          margin-left: 4px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}

function StatBox({ label, value, accent }) {
  return (
    <div className="stat-box">
      <span className={`stat-value ${accent ? 'accent' : ''}`}>{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
