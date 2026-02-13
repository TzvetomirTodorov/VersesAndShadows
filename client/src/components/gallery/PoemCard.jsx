// ─── PoemCard Component ──────────────────────────────────────────
// A compact card preview of a poem for the gallery grid.
// Shows category accent, title, dedication, body preview,
// date, mood, and action buttons (favorite, delete).
// ─────────────────────────────────────────────────────────────────

import { useState } from 'react';

export default function PoemCard({ poem, onClick, onDelete, onToggleFavorite }) {
  const [hovered, setHovered] = useState(false);
  const cat = poem.category || {};

  const dateStr = new Date(poem.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`poem-card ${hovered ? 'hovered' : ''}`}
    >
      {/* Category accent line */}
      <div
        className="card-accent"
        style={{
          background: `linear-gradient(90deg, ${cat.color || '#888'}, transparent)`,
          opacity: hovered ? 1 : 0.4,
        }}
      />

      <div className="card-content">
        {/* Category & draft badge */}
        <div className="card-meta-top">
          <span className="card-cat-icon">{cat.icon}</span>
          <span className="card-cat-label" style={{ color: cat.color }}>{cat.label}</span>
          {poem.isDraft && <span className="card-badge">DRAFT</span>}
          {poem.isFavorite && <span className="card-fav-star">★</span>}
        </div>

        {/* Title */}
        <h3 className="card-title">{poem.title}</h3>

        {/* Dedication */}
        {poem.dedication && (
          <div className="card-dedication">for {poem.dedication}</div>
        )}

        {/* Body preview */}
        <p className="card-body-preview">{poem.body}</p>
      </div>

      {/* Footer */}
      <div className="card-footer">
        <span className="card-date">{dateStr}</span>
        <div className="card-actions">
          {poem.mood && <span className="card-mood">{poem.mood}</span>}
          <button
            className={`card-action-btn fav-btn ${poem.isFavorite ? 'is-fav' : ''}`}
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(poem.id); }}
            title={poem.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {poem.isFavorite ? '★' : '☆'}
          </button>
          <button
            className="card-action-btn delete-btn"
            onClick={(e) => { e.stopPropagation(); onDelete(poem.id); }}
            style={{ opacity: hovered ? 1 : 0 }}
          >
            ✕
          </button>
        </div>
      </div>

      <style>{`
        .poem-card {
          padding: 24px 28px;
          border: 1px solid var(--border-subtle);
          border-radius: 12px;
          cursor: pointer;
          background: var(--bg-secondary);
          transition: all 0.4s ease;
          position: relative;
          overflow: hidden;
        }
        .poem-card.hovered {
          background: var(--bg-elevated);
          border-color: var(--border-default);
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        }
        .card-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          transition: opacity 0.4s ease;
        }
        .card-meta-top {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .card-cat-icon { font-size: 0.9rem; }
        .card-cat-label {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          opacity: 0.8;
        }
        .card-badge {
          font-size: 0.65rem;
          padding: 2px 8px;
          border-radius: 10px;
          background: var(--border-subtle);
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }
        .card-fav-star {
          color: #d4a017;
          font-size: 0.85rem;
        }
        .card-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.3rem;
          font-weight: 500;
          color: var(--text-primary);
          margin: 0 0 8px;
          line-height: 1.3;
        }
        .card-dedication {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-style: italic;
          margin-bottom: 8px;
        }
        .card-body-preview {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.7;
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          white-space: pre-line;
        }
        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 14px;
          padding-top: 10px;
          border-top: 1px solid var(--border-subtle);
        }
        .card-date {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .card-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .card-mood {
          font-size: 0.7rem;
          color: var(--text-muted);
          font-style: italic;
        }
        .card-action-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.85rem;
          padding: 4px 6px;
          border-radius: 4px;
          transition: all 0.3s ease;
          color: var(--text-muted);
        }
        .fav-btn.is-fav {
          color: #d4a017;
        }
        .delete-btn:hover {
          color: var(--danger);
        }
      `}</style>
    </div>
  );
}
