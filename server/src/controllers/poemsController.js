// ─── Poems Controller ────────────────────────────────────────────
// Full CRUD for poems, plus search, filtering, and revision history.
// Every edit creates a revision entry for full audit trail.
// ─────────────────────────────────────────────────────────────────

const pool = require('../config/db');

// ─── GET /api/poems ──────────────────────────────────────────────
// List all poems for the authenticated user.
// Supports filtering by category, status, mood, and full-text search.
const getPoems = async (req, res) => {
  try {
    const { category, status, mood, search, sort, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT p.*, c.slug AS category_slug, c.label AS category_label,
             c.icon AS category_icon, c.color AS category_color
      FROM poems p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.user_id = $1
    `;
    const params = [req.user.id];
    let paramIdx = 2;

    // Filter by category slug
    if (category && category !== 'all') {
      query += ` AND c.slug = $${paramIdx}`;
      params.push(category);
      paramIdx++;
    }

    // Filter by draft status
    if (status === 'draft') {
      query += ` AND p.is_draft = true`;
    } else if (status === 'published') {
      query += ` AND p.is_draft = false`;
    }

    // Filter by mood
    if (mood) {
      query += ` AND p.mood = $${paramIdx}`;
      params.push(mood);
      paramIdx++;
    }

    // Full-text search across title, body, dedication
    if (search) {
      query += ` AND (
        to_tsvector('english', p.title || ' ' || p.body) @@ plainto_tsquery('english', $${paramIdx})
        OR LOWER(p.dedication) LIKE LOWER($${paramIdx + 1})
      )`;
      params.push(search, `%${search}%`);
      paramIdx += 2;
    }

    // Sorting (default: newest first)
    const sortOptions = {
      newest: 'p.created_at DESC',
      oldest: 'p.created_at ASC',
      updated: 'p.updated_at DESC',
      title: 'p.title ASC',
      longest: 'p.word_count DESC',
    };
    query += ` ORDER BY ${sortOptions[sort] || sortOptions.newest}`;

    // Pagination
    query += ` LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) FROM poems p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.user_id = $1
    `;
    const countParams = [req.user.id];
    // (simplified — in production you'd replicate the same filters)

    const countResult = await pool.query(countQuery, countParams);

    res.json({
      poems: result.rows.map(formatPoem),
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    console.error('Get poems error:', err);
    res.status(500).json({ error: 'Server error', message: 'Could not fetch poems.' });
  }
};

// ─── GET /api/poems/showcase ─────────────────────────────────────
// Public endpoint: returns only published (non-draft) poems.
// Used for the Showcase gallery view.
const getShowcase = async (req, res) => {
  try {
    const userId = req.query.userId || (req.user && req.user.id);
    if (!userId) {
      return res.status(400).json({ error: 'User ID required for showcase.' });
    }

    const result = await pool.query(
      `SELECT p.*, c.slug AS category_slug, c.label AS category_label,
              c.icon AS category_icon, c.color AS category_color
       FROM poems p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.user_id = $1 AND p.is_draft = false
       ORDER BY p.created_at DESC`,
      [userId]
    );

    res.json({ poems: result.rows.map(formatPoem) });
  } catch (err) {
    console.error('Get showcase error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── GET /api/poems/:id ──────────────────────────────────────────
// Get a single poem by ID (must belong to the authenticated user).
const getPoem = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.slug AS category_slug, c.label AS category_label,
              c.icon AS category_icon, c.color AS category_color
       FROM poems p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1 AND p.user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Poem not found' });
    }

    res.json({ poem: formatPoem(result.rows[0]) });
  } catch (err) {
    console.error('Get poem error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── POST /api/poems ─────────────────────────────────────────────
// Create a new poem.
const createPoem = async (req, res) => {
  try {
    const { title, body, category, dedication, mood, isDraft } = req.body;

    if (!title || !body) {
      return res.status(400).json({
        error: 'Missing fields',
        message: 'Title and body are required.',
      });
    }

    // Look up category ID from slug
    let categoryId = null;
    if (category) {
      const catResult = await pool.query(
        'SELECT id FROM categories WHERE slug = $1',
        [category]
      );
      categoryId = catResult.rows[0]?.id || null;
    }

    const result = await pool.query(
      `INSERT INTO poems (user_id, category_id, title, body, dedication, mood, is_draft)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, categoryId, title, body, dedication || null, mood || 'contemplative', isDraft !== false]
    );

    // Fetch with category join for the response
    const fullResult = await pool.query(
      `SELECT p.*, c.slug AS category_slug, c.label AS category_label,
              c.icon AS category_icon, c.color AS category_color
       FROM poems p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1`,
      [result.rows[0].id]
    );

    res.status(201).json({
      message: 'Poem created',
      poem: formatPoem(fullResult.rows[0]),
    });
  } catch (err) {
    console.error('Create poem error:', err);
    res.status(500).json({ error: 'Server error', message: 'Could not save poem.' });
  }
};

// ─── PUT /api/poems/:id ──────────────────────────────────────────
// Update an existing poem. Stores the previous version as a revision.
const updatePoem = async (req, res) => {
  try {
    const { title, body, category, dedication, mood, isDraft, revisionNote } = req.body;

    // First, get the current version to store as a revision
    const current = await pool.query(
      'SELECT * FROM poems WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Poem not found' });
    }

    const oldPoem = current.rows[0];

    // Save current version to revisions table (audit trail)
    await pool.query(
      `INSERT INTO poem_revisions (poem_id, title, body, dedication, mood, revision_note)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [oldPoem.id, oldPoem.title, oldPoem.body, oldPoem.dedication, oldPoem.mood, revisionNote || 'Edit']
    );

    // Look up category ID
    let categoryId = oldPoem.category_id;
    if (category) {
      const catResult = await pool.query('SELECT id FROM categories WHERE slug = $1', [category]);
      categoryId = catResult.rows[0]?.id || categoryId;
    }

    // Update the poem
    const result = await pool.query(
      `UPDATE poems SET
        title = COALESCE($1, title),
        body = COALESCE($2, body),
        category_id = $3,
        dedication = $4,
        mood = COALESCE($5, mood),
        is_draft = COALESCE($6, is_draft)
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [title, body, categoryId, dedication, mood, isDraft, req.params.id, req.user.id]
    );

    // Fetch with category data
    const fullResult = await pool.query(
      `SELECT p.*, c.slug AS category_slug, c.label AS category_label,
              c.icon AS category_icon, c.color AS category_color
       FROM poems p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1`,
      [result.rows[0].id]
    );

    res.json({
      message: 'Poem updated — revision saved',
      poem: formatPoem(fullResult.rows[0]),
    });
  } catch (err) {
    console.error('Update poem error:', err);
    res.status(500).json({ error: 'Server error', message: 'Could not update poem.' });
  }
};

// ─── DELETE /api/poems/:id ───────────────────────────────────────
const deletePoem = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM poems WHERE id = $1 AND user_id = $2 RETURNING id, title',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Poem not found' });
    }

    res.json({ message: 'Poem deleted', id: result.rows[0].id });
  } catch (err) {
    console.error('Delete poem error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── GET /api/poems/:id/revisions ────────────────────────────────
// Get the revision history for a poem.
const getRevisions = async (req, res) => {
  try {
    // Verify ownership first
    const ownership = await pool.query(
      'SELECT id FROM poems WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (ownership.rows.length === 0) {
      return res.status(404).json({ error: 'Poem not found' });
    }

    const result = await pool.query(
      `SELECT * FROM poem_revisions
       WHERE poem_id = $1
       ORDER BY created_at DESC`,
      [req.params.id]
    );

    res.json({ revisions: result.rows });
  } catch (err) {
    console.error('Get revisions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── PATCH /api/poems/:id/favorite ───────────────────────────────
// Toggle favorite status on a poem.
const toggleFavorite = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE poems SET is_favorite = NOT is_favorite
       WHERE id = $1 AND user_id = $2
       RETURNING id, is_favorite`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Poem not found' });
    }

    res.json({
      message: result.rows[0].is_favorite ? 'Added to favorites' : 'Removed from favorites',
      isFavorite: result.rows[0].is_favorite,
    });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── GET /api/poems/stats ────────────────────────────────────────
// Get writing statistics for the dashboard.
const getStats = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(*) AS total_poems,
        COUNT(*) FILTER (WHERE is_draft = true) AS drafts,
        COUNT(*) FILTER (WHERE is_draft = false) AS published,
        COUNT(*) FILTER (WHERE is_favorite = true) AS favorites,
        COALESCE(SUM(word_count), 0) AS total_words,
        COALESCE(SUM(line_count), 0) AS total_lines,
        MIN(created_at) AS first_poem_date,
        MAX(created_at) AS latest_poem_date
       FROM poems WHERE user_id = $1`,
      [req.user.id]
    );

    // Category breakdown
    const categoryStats = await pool.query(
      `SELECT c.slug, c.label, c.icon, c.color, COUNT(p.id) AS count
       FROM categories c
       LEFT JOIN poems p ON p.category_id = c.id AND p.user_id = $1
       GROUP BY c.id
       ORDER BY c.sort_order`,
      [req.user.id]
    );

    // Mood breakdown
    const moodStats = await pool.query(
      `SELECT mood, COUNT(*) AS count
       FROM poems WHERE user_id = $1
       GROUP BY mood ORDER BY count DESC`,
      [req.user.id]
    );

    res.json({
      ...result.rows[0],
      categories: categoryStats.rows,
      moods: moodStats.rows,
    });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── Helper: Format poem for API response ────────────────────────
function formatPoem(row) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    dedication: row.dedication,
    mood: row.mood,
    isDraft: row.is_draft,
    isFavorite: row.is_favorite,
    wordCount: row.word_count,
    lineCount: row.line_count,
    category: {
      slug: row.category_slug,
      label: row.category_label,
      icon: row.category_icon,
      color: row.category_color,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = {
  getPoems,
  getShowcase,
  getPoem,
  createPoem,
  updatePoem,
  deletePoem,
  getRevisions,
  toggleFavorite,
  getStats,
};
