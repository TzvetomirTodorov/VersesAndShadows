// ─── Auth Routes ─────────────────────────────────────────────────
// POST /api/auth/register  → Create new account
// POST /api/auth/login     → Sign in
// GET  /api/auth/me        → Get current user profile
// PATCH /api/auth/me       → Update profile
// ─────────────────────────────────────────────────────────────────

const router = require('express').Router();
const { register, login, getMe, updateMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, updateMe);

module.exports = router;
