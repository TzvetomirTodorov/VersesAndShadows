// ─── Poems Routes ────────────────────────────────────────────────
// GET    /api/poems            → List all poems (filtered)
// GET    /api/poems/stats      → Writing statistics
// GET    /api/poems/showcase   → Published poems only
// POST   /api/poems            → Create new poem
// GET    /api/poems/:id        → Get single poem
// PUT    /api/poems/:id        → Update poem (creates revision)
// DELETE /api/poems/:id        → Delete poem
// GET    /api/poems/:id/revisions  → Revision history
// PATCH  /api/poems/:id/favorite   → Toggle favorite
// ─────────────────────────────────────────────────────────────────

const router = require('express').Router();
const {
  getPoems, getShowcase, getPoem, createPoem,
  updatePoem, deletePoem, getRevisions, toggleFavorite, getStats,
} = require('../controllers/poemsController');
const { authenticate, optionalAuth } = require('../middleware/auth');

// All poem routes require authentication (except showcase)
router.get('/stats', authenticate, getStats);
router.get('/showcase', optionalAuth, getShowcase);
router.get('/', authenticate, getPoems);
router.post('/', authenticate, createPoem);
router.get('/:id', authenticate, getPoem);
router.put('/:id', authenticate, updatePoem);
router.delete('/:id', authenticate, deletePoem);
router.get('/:id/revisions', authenticate, getRevisions);
router.patch('/:id/favorite', authenticate, toggleFavorite);

module.exports = router;
