-- ╔═══════════════════════════════════════════════════════════════╗
-- ║   VERSES & SHADOWS — Initial Database Migration              ║
-- ║   001_initial_schema.sql                                     ║
-- ║   Creates: users, categories, poems, poem_revisions          ║
-- ╚═══════════════════════════════════════════════════════════════╝

-- ─── Enable UUID extension ───────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users Table ─────────────────────────────────────────────────
-- Stores poet accounts with hashed passwords.
-- pen_name is the public-facing display name (like ~Tzvetty).
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username      VARCHAR(50) UNIQUE NOT NULL,
  email         VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  pen_name      VARCHAR(100) NOT NULL,
  bio           TEXT DEFAULT '',
  avatar_url    VARCHAR(500),
  theme_pref    VARCHAR(10) DEFAULT 'dark' CHECK (theme_pref IN ('dark', 'light')),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE users IS 'Poet accounts for Verses & Shadows';

-- ─── Categories Table ────────────────────────────────────────────
-- Pre-seeded poem categories (dark, light, memorial, etc.)
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  slug        VARCHAR(30) UNIQUE NOT NULL,
  label       VARCHAR(50) NOT NULL,
  icon        VARCHAR(10),
  color       VARCHAR(7),
  sort_order  INTEGER DEFAULT 0
);

COMMENT ON TABLE categories IS 'Poem categories like Dark & Raw, Memorial, Political, etc.';

-- ─── Poems Table ─────────────────────────────────────────────────
-- The core table. Stores poem content, metadata, and publishing status.
-- is_draft controls visibility in the public Showcase view.
CREATE TABLE IF NOT EXISTS poems (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id   INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  title         VARCHAR(300) NOT NULL,
  body          TEXT NOT NULL,
  dedication    VARCHAR(200),
  mood          VARCHAR(30) DEFAULT 'contemplative',
  is_draft      BOOLEAN DEFAULT true,
  is_favorite   BOOLEAN DEFAULT false,
  word_count    INTEGER GENERATED ALWAYS AS (
    array_length(string_to_array(trim(body), ' '), 1)
  ) STORED,
  line_count    INTEGER GENERATED ALWAYS AS (
    array_length(string_to_array(trim(body), E'\n'), 1)
  ) STORED,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE poems IS 'Individual poems with content, category, mood, and draft status';

-- ─── Poem Revisions (Audit Trail) ───────────────────────────────
-- Every time a poem is edited, the previous version is stored here.
-- This gives you a full revision history — like Git for your poetry.
CREATE TABLE IF NOT EXISTS poem_revisions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poem_id       UUID NOT NULL REFERENCES poems(id) ON DELETE CASCADE,
  title         VARCHAR(300) NOT NULL,
  body          TEXT NOT NULL,
  dedication    VARCHAR(200),
  mood          VARCHAR(30),
  revision_note VARCHAR(200),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE poem_revisions IS 'Revision history for poems — preserves every edit';

-- ─── Indexes for Performance ─────────────────────────────────────
CREATE INDEX idx_poems_user_id ON poems(user_id);
CREATE INDEX idx_poems_category ON poems(category_id);
CREATE INDEX idx_poems_is_draft ON poems(is_draft);
CREATE INDEX idx_poems_created_at ON poems(created_at DESC);
CREATE INDEX idx_poems_user_draft ON poems(user_id, is_draft);
CREATE INDEX idx_poem_revisions_poem_id ON poem_revisions(poem_id);
CREATE INDEX idx_poems_search ON poems USING GIN(to_tsvector('english', title || ' ' || body));

-- ─── Updated_at Trigger ──────────────────────────────────────────
-- Automatically updates the updated_at timestamp on any row change.
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_poems_updated_at
  BEFORE UPDATE ON poems
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Seed Categories ─────────────────────────────────────────────
INSERT INTO categories (slug, label, icon, color, sort_order) VALUES
  ('dark',      'Dark & Raw',    '🌑', '#8b0000', 1),
  ('light',     'Light & Hope',  '☀️',  '#d4a017', 2),
  ('memorial',  'Memorial',      '🕯️',  '#6b7b8d', 3),
  ('political', 'Political',     '⚡',  '#c0392b', 4),
  ('love',      'Love & Loss',   '💔',  '#8e44ad', 5),
  ('nature',    'Nature',        '🌿',  '#27ae60', 6),
  ('personal',  'Personal',      '🪶',  '#e67e22', 7),
  ('free',      'Free Verse',    '〰️',  '#2980b9', 8)
ON CONFLICT (slug) DO NOTHING;

-- ─── Full-Text Search Function ───────────────────────────────────
-- Search poems by title and body content using PostgreSQL FTS.
CREATE OR REPLACE FUNCTION search_poems(
  p_user_id UUID,
  p_query TEXT,
  p_limit INTEGER DEFAULT 20
)
RETURNS SETOF poems AS $$
BEGIN
  RETURN QUERY
    SELECT *
    FROM poems
    WHERE user_id = p_user_id
      AND to_tsvector('english', title || ' ' || body)
          @@ plainto_tsquery('english', p_query)
    ORDER BY ts_rank(
      to_tsvector('english', title || ' ' || body),
      plainto_tsquery('english', p_query)
    ) DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION search_poems IS 'Full-text search across poem titles and bodies';
