// ─── Poem Editor Component ───────────────────────────────────────
// Rich editor for composing and editing poems.
// Features: title, dedication, category picker, mood selector,
// draft/published toggle, auto-resize textarea, and word stats.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from 'react';

const MOODS = [
  'contemplative', 'angry', 'hopeful', 'sorrowful',
  'defiant', 'peaceful', 'nostalgic', 'passionate',
];

export default function PoemEditor({ poem, categories, onSave, onCancel }) {
  const [title, setTitle] = useState(poem?.title || '');
  const [body, setBody] = useState(poem?.body || '');
  const [category, setCategory] = useState(poem?.category?.slug || 'free');
  const [mood, setMood] = useState(poem?.mood || 'contemplative');
  const [isDraft, setIsDraft] = useState(poem?.isDraft ?? true);
  const [dedication, setDedication] = useState(poem?.dedication || '');
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef(null);

  // Word and line counts
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const lineCount = body ? body.split('\n').filter((l) => l.trim()).length : 0;

  // Auto-resize textarea as content grows
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.max(240, ta.scrollHeight) + 'px';
    }
  }, [body]);

  const handleSave = async () => {
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        body: body.trim(),
        category,
        mood,
        isDraft,
        dedication: dedication.trim() || null,
      });
    } catch (err) {
      console.error('Save error:', err);
    }
    setSaving(false);
  };

  return (
    <div className="editor-wrapper animate-enter">
      {/* Editor header */}
      <div className="editor-header">
        <h2 className="editor-heading">
          {poem?.id ? 'Revise' : 'Compose'}
        </h2>
        <div className="editor-actions">
          <button onClick={onCancel} className="btn btn-secondary">Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim() || !body.trim()}
            className="btn btn-primary"
          >
            {saving ? 'Saving...' : isDraft ? 'Save Draft' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Title input */}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title your verse..."
        className="editor-title"
      />

      {/* Dedication (optional) */}
      <input
        value={dedication}
        onChange={(e) => setDedication(e.target.value)}
        placeholder="Dedicated to... (optional)"
        className="editor-dedication"
      />

      {/* Category & Mood row */}
      <div className="editor-meta-row">
        <div className="form-group">
          <label className="label">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {(categories || []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="label">Mood</label>
          <select value={mood} onChange={(e) => setMood(e.target.value)}>
            {MOODS.map((m) => (
              <option key={m} value={m}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Draft/Published toggle */}
      <button onClick={() => setIsDraft(!isDraft)} className="draft-toggle">
        <span
          className="draft-indicator"
          style={{ background: isDraft ? 'var(--text-muted)' : 'var(--success)' }}
        />
        {isDraft ? 'Draft — Private' : 'Published — Visible in Showcase'}
      </button>

      {/* Poem body */}
      <textarea
        ref={textareaRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Let the words flow..."
        className="editor-body"
      />

      {/* Stats bar */}
      <div className="editor-stats">
        <span>{wordCount} words</span>
        <span>{lineCount} lines</span>
        <span>{body.length} chars</span>
      </div>

      <style>{`
        .editor-wrapper {
          max-width: 720px;
          margin: 0 auto;
          padding: 24px 16px 60px;
        }
        .editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 12px;
        }
        .editor-heading {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.5rem;
          font-weight: 300;
          color: var(--text-accent);
        }
        .editor-actions {
          display: flex;
          gap: 8px;
        }
        .editor-title {
          font-family: 'Cormorant Garamond', serif !important;
          font-size: 1.4rem !important;
          font-weight: 400;
          border: none !important;
          border-bottom: 1px solid var(--border-default) !important;
          border-radius: 0 !important;
          padding: 12px 4px !important;
          background: transparent !important;
          margin-bottom: 12px;
        }
        .editor-dedication {
          font-size: 0.9rem !important;
          font-style: italic;
          border: none !important;
          border-bottom: 1px solid var(--border-subtle) !important;
          border-radius: 0 !important;
          padding: 8px 4px !important;
          background: transparent !important;
          margin-bottom: 20px;
        }
        .editor-meta-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 16px;
        }
        .draft-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border: 1px solid var(--border-default);
          border-radius: 20px;
          background: transparent;
          cursor: pointer;
          font-family: 'Source Serif 4', serif;
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 20px;
          transition: all 0.3s ease;
        }
        .draft-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          transition: background 0.3s ease;
        }
        .editor-body {
          min-height: 240px;
          resize: none;
          font-size: 1.05rem !important;
          line-height: 1.9 !important;
          white-space: pre-wrap;
          padding: 20px !important;
          border-radius: 12px !important;
        }
        .editor-stats {
          display: flex;
          gap: 20px;
          margin-top: 12px;
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        @media (max-width: 480px) {
          .editor-meta-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
