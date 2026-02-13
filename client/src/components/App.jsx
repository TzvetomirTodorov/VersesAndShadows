// ─── App Component ───────────────────────────────────────────────
// The main application shell. Manages top-level state for views,
// poems data, categories, and coordinates between all components.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { poemsAPI, categoriesAPI } from '../services/api';

import Particles from './common/Particles';
import AuthScreen from './auth/AuthScreen';
import Header from './layout/Header';
import PoemEditor from './editor/PoemEditor';
import PoemCard from './gallery/PoemCard';
import PoemView from './gallery/PoemView';
import StatsDashboard from './gallery/StatsDashboard';

export default function App() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { dark } = useTheme();

  // ─── State ─────────────────────────────────────────────────────
  const [view, setView] = useState('gallery');
  const [poems, setPoems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingPoem, setEditingPoem] = useState(null);
  const [readingPoem, setReadingPoem] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Filters
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // ─── Load Data ─────────────────────────────────────────────────
  const loadPoems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCategory !== 'all') params.category = filterCategory;
      if (filterStatus !== 'all') params.status = filterStatus;
      if (searchQuery.trim()) params.search = searchQuery;

      const { data } = await poemsAPI.getAll(params);
      setPoems(data.poems);
    } catch (err) {
      console.error('Failed to load poems:', err);
    }
    setLoading(false);
  }, [filterCategory, filterStatus, searchQuery]);

  const loadShowcase = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await poemsAPI.getShowcase();
      setPoems(data.poems);
    } catch (err) {
      console.error('Failed to load showcase:', err);
    }
    setLoading(false);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await poemsAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await categoriesAPI.getAll();
      setCategories(data.categories);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, []);

  // Load data when authenticated or when view/filters change
  useEffect(() => {
    if (!isAuthenticated) return;
    loadCategories();
    loadStats();
  }, [isAuthenticated, loadCategories, loadStats]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (view === 'gallery') loadPoems();
    else if (view === 'showcase') loadShowcase();
  }, [isAuthenticated, view, loadPoems, loadShowcase]);

  // ─── Handlers ──────────────────────────────────────────────────
  const handleCompose = useCallback(() => {
    setEditingPoem(null);
    setView('editor');
  }, []);

  const handleEdit = useCallback((poem) => {
    setEditingPoem(poem);
    setView('editor');
  }, []);

  const handleSavePoem = useCallback(async (poemData) => {
    try {
      if (editingPoem?.id) {
        await poemsAPI.update(editingPoem.id, poemData);
      } else {
        await poemsAPI.create(poemData);
      }
      setView('gallery');
      setEditingPoem(null);
      // Reload poems and stats
      loadPoems();
      loadStats();
    } catch (err) {
      console.error('Save failed:', err);
      throw err;
    }
  }, [editingPoem, loadPoems, loadStats]);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this poem? This cannot be undone.')) return;
    try {
      await poemsAPI.delete(id);
      setPoems((prev) => prev.filter((p) => p.id !== id));
      loadStats();
      if (readingPoem?.id === id) {
        setView('gallery');
        setReadingPoem(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }, [readingPoem, loadStats]);

  const handleToggleFavorite = useCallback(async (id) => {
    try {
      const { data } = await poemsAPI.toggleFavorite(id);
      setPoems((prev) =>
        prev.map((p) => p.id === id ? { ...p, isFavorite: data.isFavorite } : p)
      );
    } catch (err) {
      console.error('Favorite toggle failed:', err);
    }
  }, []);

  const handleReadPoem = useCallback((poem) => {
    setReadingPoem(poem);
    setView('reading');
  }, []);

  const handleNavigate = useCallback((newView) => {
    setView(newView);
    setFilterCategory('all');
    setFilterStatus('all');
    setSearchQuery('');
    setReadingPoem(null);
  }, []);

  // ─── Auth loading state ────────────────────────────────────────
  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--gradient-page)',
      }}>
        <Particles />
        <div style={{
          fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem',
          color: 'var(--text-accent)', opacity: 0.6, position: 'relative', zIndex: 1,
          animation: 'pulse 1.5s infinite',
        }}>
          Verses & Shadows
        </div>
      </div>
    );
  }

  // ─── Unauthenticated: Show Auth Screen ─────────────────────────
  if (!isAuthenticated) {
    return (
      <>
        <Particles />
        <AuthScreen />
      </>
    );
  }

  // ─── Editor View ───────────────────────────────────────────────
  if (view === 'editor') {
    return (
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Particles />
        <PoemEditor
          poem={editingPoem}
          categories={categories}
          onSave={handleSavePoem}
          onCancel={() => { setView('gallery'); setEditingPoem(null); }}
        />
      </div>
    );
  }

  // ─── Reading View ──────────────────────────────────────────────
  if (view === 'reading' && readingPoem) {
    return (
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Particles />
        <PoemView
          poem={readingPoem}
          onBack={() => { setView('gallery'); setReadingPoem(null); }}
          onEdit={handleEdit}
        />
      </div>
    );
  }

  // ─── Stats Dashboard View ─────────────────────────────────────
  if (view === 'stats') {
    return (
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Particles />
        <Header
          currentView={view}
          onNavigate={handleNavigate}
          onCompose={handleCompose}
          stats={stats}
        />
        <StatsDashboard />
      </div>
    );
  }

  // ─── Gallery / Showcase View ──────────────────────────────────
  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      <Particles />
      <Header
        currentView={view}
        onNavigate={handleNavigate}
        onCompose={handleCompose}
        stats={stats}
      />

      {/* Filters bar */}
      <div className="filters-bar">
        {/* Search */}
        <div className="search-wrapper">
          <span className="search-icon">⌕</span>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search poems..."
            className="search-input"
          />
        </div>

        {/* Category pills */}
        <div className="filter-pills">
          <button
            onClick={() => setFilterCategory('all')}
            className={`pill ${filterCategory === 'all' ? 'active' : ''}`}
          >All</button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setFilterCategory(
                filterCategory === cat.slug ? 'all' : cat.slug
              )}
              className={`pill ${filterCategory === cat.slug ? 'active' : ''}`}
              style={filterCategory === cat.slug ? { color: cat.color, borderColor: cat.color } : {}}
            >
              {cat.icon}
            </button>
          ))}
        </div>

        {/* Status filter (gallery only) */}
        {view === 'gallery' && (
          <div className="filter-pills">
            {['all', 'published', 'draft'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`pill ${filterStatus === s ? 'active' : ''}`}
                style={{ fontSize: '0.7rem' }}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Poem grid */}
      <div className="poems-grid">
        {loading ? (
          <div className="poems-empty" style={{ animation: 'pulse 1.5s infinite' }}>
            Loading your verses...
          </div>
        ) : poems.length === 0 ? (
          <div className="poems-empty animate-enter">
            <div className="empty-title">
              {searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
                ? 'No poems match your filters'
                : 'Your journal awaits'}
            </div>
            <div className="empty-subtitle">
              {searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Compose your first verse to begin.'}
            </div>
            {!searchQuery && filterCategory === 'all' && (
              <button onClick={handleCompose} className="btn btn-primary" style={{ marginTop: 20 }}>
                Compose First Poem
              </button>
            )}
          </div>
        ) : (
          poems.map((poem) => (
            <PoemCard
              key={poem.id}
              poem={poem}
              onClick={() => handleReadPoem(poem)}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          ))
        )}
      </div>

      <style>{`
        .filters-bar {
          padding: 16px 24px;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .search-wrapper {
          position: relative;
          flex: 1 1 200px;
          max-width: 320px;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          font-size: 0.85rem;
          pointer-events: none;
        }
        .search-input {
          padding: 8px 12px 8px 32px !important;
          font-size: 0.85rem !important;
          border-radius: 20px !important;
        }
        .filter-pills {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .poems-grid {
          padding: 8px 24px 60px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 16px;
        }
        .poems-empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
        }
        .empty-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.5rem;
          color: var(--text-muted);
          margin-bottom: 12px;
        }
        .empty-subtitle {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
