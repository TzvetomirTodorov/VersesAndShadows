// ─── Database Configuration ──────────────────────────────────────────
// Uses the same pg Pool pattern as PawsTrack and HYOW.
// Connects via DATABASE_URL from Railway in production,
// or local PostgreSQL in development.
// ─────────────────────────────────────────────────────────────────────

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }  // Railway requires SSL
    : false,
  max: 20,                           // Max connections in pool
  idleTimeoutMillis: 30000,          // Close idle connections after 30s
  connectionTimeoutMillis: 2000,     // Fail fast if can't connect in 2s
});

// Log successful connection (helpful for debugging Railway deploys)
pool.on('connect', () => {
  console.log('📖 Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected PostgreSQL error:', err);
  process.exit(-1);
});

module.exports = pool;
