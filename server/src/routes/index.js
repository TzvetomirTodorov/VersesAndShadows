// ─── Route Index ─────────────────────────────────────────────────
// Central router that mounts all API route modules.
// Same pattern used in PawsTrack and HYOW.
// ─────────────────────────────────────────────────────────────────

const router = require('express').Router();

const authRoutes = require('./auth');
const poemsRoutes = require('./poems');
const categoriesRoutes = require('./categories');

router.use('/auth', authRoutes);
router.use('/poems', poemsRoutes);
router.use('/categories', categoriesRoutes);

// Health check endpoint (useful for Railway deploy monitoring)
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Verses & Shadows API',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
