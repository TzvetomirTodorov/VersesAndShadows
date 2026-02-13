// ─── Auth Controller ─────────────────────────────────────────────
// Handles user registration, login, and profile management.
// Passwords are hashed with bcrypt, sessions managed via JWT.
// ─────────────────────────────────────────────────────────────────

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Generate a JWT token for the given user
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, penName: user.pen_name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ─── POST /api/auth/register ─────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, email, password, penName } = req.body;

    // Validate required fields
    if (!username || !password || !penName) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Username, password, and pen name are required.',
      });
    }

    // Check if username already taken
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE LOWER(username) = LOWER($1)',
      [username]
    );
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'Username taken',
        message: 'That username is already in use. Try another one.',
      });
    }

    // Check if email already taken (if provided)
    if (email) {
      const existingEmail = await pool.query(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
        [email]
      );
      if (existingEmail.rows.length > 0) {
        return res.status(409).json({
          error: 'Email taken',
          message: 'An account with that email already exists.',
        });
      }
    }

    // Hash password (10 salt rounds — good balance of security & speed)
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert new user
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, pen_name)
       VALUES (LOWER($1), LOWER($2), $3, $4)
       RETURNING id, username, email, pen_name, bio, theme_pref, created_at`,
      [username, email || null, passwordHash, penName]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      message: 'Welcome to Verses & Shadows!',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        penName: user.pen_name,
        bio: user.bio,
        themePref: user.theme_pref,
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error', message: 'Could not create account.' });
  }
};

// ─── POST /api/auth/login ────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: 'Missing credentials',
        message: 'Please provide both username and password.',
      });
    }

    // Look up user
    const result = await pool.query(
      `SELECT id, username, email, password_hash, pen_name, bio, theme_pref, created_at
       FROM users WHERE LOWER(username) = LOWER($1)`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Username or password is incorrect.',
      });
    }

    const user = result.rows[0];

    // Compare provided password with stored hash
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Username or password is incorrect.',
      });
    }

    const token = generateToken(user);

    res.json({
      message: 'Welcome back, poet.',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        penName: user.pen_name,
        bio: user.bio,
        themePref: user.theme_pref,
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error', message: 'Could not sign in.' });
  }
};

// ─── GET /api/auth/me ────────────────────────────────────────────
// Returns the authenticated user's profile (requires JWT)
const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email, pen_name, bio, avatar_url, theme_pref, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      penName: user.pen_name,
      bio: user.bio,
      avatarUrl: user.avatar_url,
      themePref: user.theme_pref,
      createdAt: user.created_at,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ─── PATCH /api/auth/me ──────────────────────────────────────────
// Update profile (pen name, bio, theme preference)
const updateMe = async (req, res) => {
  try {
    const { penName, bio, email, themePref } = req.body;

    const result = await pool.query(
      `UPDATE users SET
        pen_name = COALESCE($1, pen_name),
        bio = COALESCE($2, bio),
        email = COALESCE(LOWER($3), email),
        theme_pref = COALESCE($4, theme_pref)
       WHERE id = $5
       RETURNING id, username, email, pen_name, bio, avatar_url, theme_pref`,
      [penName, bio, email, themePref, req.user.id]
    );

    const user = result.rows[0];
    res.json({
      message: 'Profile updated',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        penName: user.pen_name,
        bio: user.bio,
        avatarUrl: user.avatar_url,
        themePref: user.theme_pref,
      },
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, login, getMe, updateMe };
