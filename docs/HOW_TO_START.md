# How to Start Locally

This guide explains how to run the full portfolio stack (PostgreSQL, Express backend, and React Vite frontend) on your local machine.

---

## 1. Prerequisites

- **Node.js** (v20+ / v24+ recommended) and **npm**
- **PostgreSQL** (local instance or a Neon development branch)

---

## 2. Environment Configuration

1. Create `backend/.env` with your local database and JWT settings:
   - `PORT=5000`
   - `FRONTEND_URL=http://localhost:5173`
   - `DB_HOST=localhost`
   - `DB_PORT=5432`
   - `DB_NAME=portfolio`
   - `DB_USER=portfolio_user`
   - `DB_PASSWORD=portfolio_pass`
   - `JWT_SECRET=<your-local-secret>`
   - `JWT_REFRESH_SECRET=<your-local-refresh-secret>`
2. (Optional) If testing Vercel Blob uploads locally, set `BLOB_READ_WRITE_TOKEN` in `backend/.env` and enable `ENABLE_PDF_UPLOAD: true` in `frontend/src/config/features.ts`.

---

## 3. Database Setup & Migrations

Ensure the PostgreSQL database exists and apply migrations before starting the app for the first time:

```bash
cd backend
npm install
npm run migrate:up
```

For full details on creating databases, rolling back, and writing new migrations, see [MIGRATION_SETUP.md](MIGRATION_SETUP.md).

---

## 4. Start the Whole Project (Recommended)

Use the [`scripts/start-whole.sh`](../scripts/start-whole.sh) script from the repository root. It installs any missing dependencies, launches both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`), and cleanly stops both on `Ctrl+C`:

```bash
chmod +x scripts/start-whole.sh
./scripts/start-whole.sh
```

### Manual Startup (Alternative)

If you prefer separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run backend:dev

# Terminal 2 — Frontend (http://localhost:5173)
npm run frontend:dev
```

Once running:
- **Frontend**: `http://localhost:5173`
- **Backend Health**: `http://localhost:5000/api/health`
- **Swagger API Docs**: `http://localhost:5000/api/docs`
