# 📖 Verses & Shadows

**A PERN Stack Poetry Journal** — Write, categorize, and showcase your verses with atmospheric dark & light themes.

Built by Tzvetomir Todorov.

---

## Tech Stack

This project uses the same **PERN stack** architecture as PawsTrack and HoldYourOwnBrand (HYOW):

**Backend:** Node.js, Express, PostgreSQL (hosted on Railway)
**Frontend:** React 18, Vite, CSS Custom Properties (hosted on Vercel)
**Auth:** JWT with bcrypt password hashing
**Database:** PostgreSQL with full-text search, UUID primary keys, and revision history

---

## Features

**Writing & Editing** — Mobile-friendly poem editor with auto-resize textarea, word/line/character counts, and a distraction-free compose experience.

**Categories** — Organize poems across 8 categories: Dark & Raw, Light & Hope, Memorial, Political, Love & Loss, Nature, Personal, and Free Verse.

**Mood Tagging** — Tag each poem with a mood (contemplative, angry, hopeful, sorrowful, defiant, peaceful, nostalgic, passionate).

**Draft/Published Toggle** — Keep poems private as drafts or publish them to your Showcase gallery.

**Revision History** — Every edit creates a revision entry, giving you full Git-like version history for your poetry.

**Favorites** — Star your best poems for quick access.

**Full-Text Search** — PostgreSQL-powered search across titles and bodies using `tsvector` indexing.

**Dedication Field** — Dedicate poems to people (e.g., "for Penny").

**Writing Dashboard** — Statistics on your writing journey: total poems, word counts, category/mood breakdowns.

**Dark & Light Themes** — Dark mode with floating golden ember particles (candlelight feel); light mode with warm parchment tones and soft dust motes.

**Full Authentication** — Secure registration/login with bcrypt + JWT, rate-limited auth endpoints.

---

## Quick Start (Local Development)

### Prerequisites

You need Node.js (v18+) and PostgreSQL installed locally, or a Railway PostgreSQL instance.

### Step 1: Clone and Install

```bash
git clone https://github.com/TzvetomirTodorov/VersesAndShadows.git
cd VersesAndShadows
npm install
npm run install:all
```

### Step 2: Configure Environment

```bash
# Server environment
cp server/.env.example server/.env
# Edit server/.env with your PostgreSQL connection string and JWT secret

# Client environment (only needed for production — Vite proxy handles dev)
cp client/.env.example client/.env
```

### Step 3: Run Database Migration

```bash
# If using Railway PostgreSQL:
export DATABASE_URL="your-railway-connection-string"
npm run migrate

# Or if using local PostgreSQL:
# Edit server/.env with your local connection string first
npm run migrate
```

### Step 4: Start Development Servers

```bash
# Start both backend (port 5000) and frontend (port 5173) concurrently
npm run dev

# Or start them separately:
npm run dev:server   # Express API on port 5000
npm run dev:client   # Vite dev server on port 5173
```

Visit `http://localhost:5173` in your browser.

---

## Deployment

### Backend → Railway

Railway auto-detects Node.js projects and runs `npm start`.

1. Push your repo to GitHub.
2. Connect the repo to Railway.
3. Set the **Root Directory** to `server`.
4. Add environment variables in the Railway dashboard:
   - `DATABASE_URL` (auto-set if you add a PostgreSQL plugin)
   - `JWT_SECRET` (generate a strong random string)
   - `JWT_EXPIRES_IN` = `7d`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = `https://your-vercel-url.vercel.app`

5. Run the migration once after first deploy:
   ```bash
   # In Railway shell, or locally with the Railway DATABASE_URL:
   psql "$DATABASE_URL" -f server/migrations/001_initial_schema.sql
   ```

### Frontend → Vercel

1. Import the GitHub repo in Vercel.
2. Set the **Root Directory** to `client`.
3. Set the **Build Command** to `npm run build`.
4. Set the **Output Directory** to `dist`.
5. Add environment variable:
   - `VITE_API_URL` = `https://your-railway-url.up.railway.app/api`

---

## Project Structure

```
VersesAndShadows/
├── server/                       # Express API
│   ├── migrations/               # SQL migration files
│   │   └── 001_initial_schema.sql
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            # PostgreSQL pool
│   │   │   └── migrate.js       # Migration runner
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── poemsController.js
│   │   │   └── categoriesController.js
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT validation
│   │   ├── routes/
│   │   │   ├── index.js         # Route aggregator
│   │   │   ├── auth.js
│   │   │   ├── poems.js
│   │   │   └── categories.js
│   │   └── index.js             # Express entry point
│   ├── package.json
│   └── .env.example
├── client/                       # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/AuthScreen.jsx
│   │   │   ├── common/Particles.jsx
│   │   │   ├── editor/PoemEditor.jsx
│   │   │   ├── gallery/
│   │   │   │   ├── PoemCard.jsx
│   │   │   │   ├── PoemView.jsx
│   │   │   │   └── StatsDashboard.jsx
│   │   │   ├── layout/Header.jsx
│   │   │   └── App.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── services/api.js
│   │   ├── styles/global.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── scaffold-commits.sh          # Git commit helper
├── package.json                 # Root monorepo config
├── .gitignore
└── README.md
```

---

## API Endpoints

**Auth:**
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Sign in
- `GET /api/auth/me` — Get profile (requires JWT)
- `PATCH /api/auth/me` — Update profile

**Poems:**
- `GET /api/poems` — List poems (filtered by category, status, mood, search)
- `GET /api/poems/stats` — Writing statistics
- `GET /api/poems/showcase` — Published poems only
- `POST /api/poems` — Create poem
- `GET /api/poems/:id` — Get single poem
- `PUT /api/poems/:id` — Update poem (saves revision)
- `DELETE /api/poems/:id` — Delete poem
- `GET /api/poems/:id/revisions` — Revision history
- `PATCH /api/poems/:id/favorite` — Toggle favorite

**Categories:**
- `GET /api/categories` — List all categories

**Health:**
- `GET /api/health` — API health check

---

## Git Workflow

Use the scaffold script for commits (same as PawsTrack):

```bash
chmod +x scaffold-commits.sh
./scaffold-commits.sh "feat: add revision history UI"
./scaffold-commits.sh "fix: correct word count calculation"
./scaffold-commits.sh "docs: update deployment instructions"
```

---

*~Tzvetty*
