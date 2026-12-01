# Database Migrations Guide

The backend uses **`db-migrate`** (`db-migrate` + `db-migrate-pg`) with **PostgreSQL** (local PostgreSQL in development, **Neon Serverless PostgreSQL** in production) to manage versioned, reversible schema changes.

---

## 1. How Migrations Work in This Project

- **Tracking**: `db-migrate` automatically maintains a `migrations` table in PostgreSQL to record which versions have already been applied.
- **Configuration**:
  - `backend/.dbmigraterc`: Configures the migration directory (`migrations/`) and tracking table.
  - `backend/database.json`: Defines `dev`, `test`, and `prod` connection profiles (using `${DB_HOST}`, `${DB_PORT}`, `${DB_NAME}`, `${DB_USER}`, `${DB_PASSWORD}` placeholders for production).
  - `backend/substitute-env.js`: Replaces `${VAR}` placeholders in `backend/database.json` from environment variables before running production migrations in CI/CD.
- **No Runtime Migrations**: `backend/server.js` **never** runs migrations at startup. Migrations are applied explicitly via CLI locally or via GitHub Actions (`migration.yml`).

---

## 2. Migration Inventory (`backend/migrations/`)

Each migration has a JS entry point and paired `.up.sql` / `.down.sql` scripts:

1. **`001_initial_portfolio`**: Core portfolio tables (projects, blogs, contact, experience, etc.).
2. **`002_add_authentication`**: `users` and `refresh_tokens` tables for JWT auth.
3. **`003_add_pdf_dedup_and_timeline`**: PDF deduplication (`file_hash`) and project timeline milestones.
4. **`004_enhance_portfolio_ui_ux`**: Categories, tags/settings, blog `is_hidden`, likes, and UI metadata.
5. **`005_create_research_table`**: `research` publications table.
6. **`006_add_project_dates`**: Project `start_date` and `end_date` columns.

---

## 3. Local Commands

Run from `backend/`:

```bash
npm run migrate:up       # Apply all pending migrations (dev)
npm run migrate:down     # Rollback the most recent migration (dev)
npm run migrate:status   # Check which migrations are applied/pending
npm run migrate:reset    # Rollback all migrations (dev)
npm run migrate:create -- --name "describe_change"  # Create new up/down files
```

### Local PostgreSQL Setup (First Time)

If running PostgreSQL locally with default `dev` credentials (`portfolio_user` / `portfolio_pass` / `portfolio`):

```sql
CREATE USER portfolio_user WITH PASSWORD 'portfolio_pass';
CREATE DATABASE portfolio OWNER portfolio_user;
GRANT ALL PRIVILEGES ON DATABASE portfolio TO portfolio_user;
GRANT USAGE, CREATE ON SCHEMA public TO portfolio_user;
```

---

## 4. Production Migrations (Neon + GitHub Actions)

In production, migrations are executed through `.github/workflows/migration.yml`:
1. Trigger **Database Migration** manually via `workflow_dispatch` (or via `cd-orchestrator.yml` with `run_migrations: true`).
2. The workflow runs `node substitute-env.js` using GitHub `vars.*` (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`) and `secrets.DB_PASSWORD`.
3. It runs `npm run migrate:up:prod` (`db-migrate up --env prod`) against Neon.

See [CICD_PIPELINE.md](CICD_PIPELINE.md) for the full workflow diagram.
