// ─── Categories Controller ───────────────────────────────────────
// Simple read-only controller for poem categories.
// Categories are seeded via migration and don't change at runtime.
// ─────────────────────────────────────────────────────────────────

const pool = require('../config/db');

const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, slug, label, icon, color FROM categories ORDER BY sort_order'
    );
    res.json({ categories: result.rows });
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getCategories };
