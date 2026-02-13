// ─── PoemView Component ──────────────────────────────────────────
// Full-screen reading view for a single poem. Shows the complete
// text with elegant typography, plus metadata, actions, and
// an expandable revision history panel.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { poemsAPI } from '../../services/api';

export default function PoemView({ poem, onBack, onEdit }) {
  const [revisions, setRevisions] = useState([]);
  const [showRevisions, setShowRevisions] = useState(false);

  const cat = poem.category || {};
  const dateStr = new Date(poem.createdAt).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  // Load revision history on mount
  useEffect(() => {
    if (poem.id) {
      poemsAPI.getRevisions(poem.id)
        .then((res) => setRevisions(res.data.revisions || []))
        .catch(() => {});
    }
  }, [poem.id]);

  return (
    <div className="poem-view-wrapper animate-enter">
      {/* Navigation bar */}
      <div className="pv-nav">
        <button onClick={onBack} className="btn btn-secondary">← Back</button>
        <div className="pv-nav-right">
          {revisions.length > 0 && (
            <button onClick={() => setShowRevisions(!showRevisions)} className="btn btn-secondary">
              {showRevisions ? 'Hide' : 'Revisions'} ({revisions.length})
            </button>
          )}
          <button onClick={() => onEdit(poem)} className="btn btn-secondary">Edit</button>
        </div>
      </div>

      {/* Poem header */}
      <div className="pv-header">
        <div className="pv-category" style={{ color: cat.color }}>
          {cat.icon} {cat.label}
        </div>
        <h1 className="pv-title">{poem.title}</h1>
        {poem.dedication && (
          <div className="pv-dedication">for {poem.dedication}</div>
        )}
        <div className="pv-meta">
          {dateStr} · {poem.mood}
          {poem.wordCount && ` · ${poem.wordCount} words`}
        </div>
      </div>

      {/* Poem body */}
      <div className="pv-body">{poem.body}</div>

      {/* Signature */}
      <div className="pv-signature">
        <div className="divider" style={{ width: 30 }} />
        <span>~Tzvetty</span>
      </div>

      {/* Revision history panel */}
      {showRevisions && revisions.length > 0 && (
        <div className="pv-revisions animate-enter">
          <h3 className="pv-rev-heading">Revision History</h3>
          {revisions.map((rev, i) => (
            <div key={rev.id} className="pv-revision">
              <div className="pv-rev-meta">
                <span className="pv-rev-note">{rev.revision_note || 'Edit'}</span>
                <span className="pv-rev-date">
                  {new Date(rev.created_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                    hour: 'numeric', minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="pv-rev-title">{rev.title}</div>
              <div className="pv-rev-body">{rev.body}</div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .poem-view-wrapper {
          max-width: 680px;
          margin: 0 auto;
          padding: 24px 20px 60px;
        }
        .pv-nav {
          display: flex;
          justify-content: space-between;
          margin-bottom: 32px;
        }
        .pv-nav-right {
          display: flex;
          gap: 8px;
        }
        .pv-header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 32px;
          border-bottom: 1px solid var(--border-subtle);
        }
        .pv-category {
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin-bottom: 16px;
          opacity: 0.8;
        }
        .pv-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(1.8rem, 5vw, 2.8rem);
          font-weight: 400;
          color: var(--text-primary);
          line-height: 1.2;
          letter-spacing: 0.02em;
          margin: 0 0 12px;
        }
        .pv-dedication {
          font-size: 1rem;
          color: var(--text-muted);
          font-style: italic;
        }
        .pv-meta {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 12px;
        }
        .pv-body {
          font-family: 'Source Serif 4', serif;
          font-size: 1.1rem;
          line-height: 2;
          color: var(--text-secondary);
          white-space: pre-line;
          max-width: 540px;
          margin: 0 auto;
        }
        .pv-signature {
          text-align: center;
          margin-top: 48px;
          padding-top: 24px;
          border-top: 1px solid var(--border-subtle);
          font-family: 'Cormorant Garamond', serif;
          font-size: 1rem;
          font-style: italic;
          color: var(--text-muted);
        }
        .pv-revisions {
          margin-top: 40px;
          padding-top: 24px;
          border-top: 1px solid var(--border-default);
        }
        .pv-rev-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.2rem;
          font-weight: 400;
          color: var(--text-accent);
          margin-bottom: 20px;
        }
        .pv-revision {
          padding: 16px;
          border: 1px solid var(--border-subtle);
          border-radius: 8px;
          margin-bottom: 12px;
        }
        .pv-rev-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .pv-rev-note {
          font-size: 0.75rem;
          color: var(--text-accent);
          letter-spacing: 0.05em;
        }
        .pv-rev-date {
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .pv-rev-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1rem;
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 6px;
        }
        .pv-rev-body {
          font-size: 0.85rem;
          color: var(--text-muted);
          white-space: pre-line;
          line-height: 1.6;
          max-height: 200px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}
