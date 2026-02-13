// ─── Migration Runner ────────────────────────────────────────────
// Reads all .sql files from server/migrations/ in order and
// executes them against the DATABASE_URL database.
// Usage: npm run migrate (or node src/config/migrate.js)
// ─────────────────────────────────────────────────────────────────

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runMigrations() {
  const migrationsDir = path.join(__dirname, '..', '..', 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`\n📖 Running ${files.length} migration(s)...\n`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf8');

    try {
      await pool.query(sql);
      console.log(`  ✅ ${file}`);
    } catch (err) {
      // If the error is just "already exists", that's fine — skip it
      if (err.code === '42P07' || err.code === '42710') {
        console.log(`  ⏭️  ${file} (already applied)`);
      } else {
        console.error(`  ❌ ${file}:`, err.message);
        process.exit(1);
      }
    }
  }

  console.log('\n✨ All migrations complete!\n');
  await pool.end();
}

runMigrations();
