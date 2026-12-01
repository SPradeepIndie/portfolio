# CI/CD Pipeline & GitHub Actions

This repository uses **GitHub Actions** (`.github/workflows/`) for continuous integration checks, manual database migrations, and container deployment orchestration.

---

## 1. Workflow Inventory

| Workflow File | Trigger | Responsibility |
|---|---|---|
| `ci-orchestrator.yml` | Automatic on `pull_request` to `main` | Runs PR validation by calling `backend.yml` and `frontend.yml` with `push_image: false` (no cloud secrets required). |
| `backend.yml` | Called by `ci-orchestrator.yml` or `cd-orchestrator.yml` | Runs backend syntax/unit checks (`npm test` / `node --check`) and optionally builds/pushes a Docker image. |
| `frontend.yml` | Called by `ci-orchestrator.yml` or `cd-orchestrator.yml` | Runs `npm ci`, ESLint (`npm run lint`), TypeScript + Vite build (`npm run build`), and optionally builds/pushes a Docker image. |
| `migration.yml` | Manual (`workflow_dispatch`) or `workflow_call` | Substitutes DB environment variables into `backend/database.json` via `substitute-env.js` and runs `npm run migrate:up:prod` against Neon/PostgreSQL. |
| `cd-orchestrator.yml` | Manual (`workflow_dispatch`) | Legacy Azure Container Apps orchestrator (optionally invokes `migration.yml`, `backend.yml`, `frontend.yml` with `push_image: true`). |

---

## 2. CI Flow (Pull Requests to `main`)

```mermaid
flowchart LR
  PR["Pull Request -> main"] --> CI["ci-orchestrator.yml"]
  CI --> BE["backend.yml\n(node --check)"]
  CI --> FE["frontend.yml\n(lint + tsc + vite build)"]
```

---

## 3. How Database Migrations Run in CI/CD (`migration.yml`)

Database migrations **never** run automatically on `git push` or inside `backend/server.js`. They are executed explicitly via `migration.yml`:

1. **Trigger**: Run **Database Migration** manually from the GitHub Actions UI (`workflow_dispatch`) or via `cd-orchestrator.yml` (`run_migrations: true`).
2. **Setup**: Checks out the repo, sets up Node.js 20, and runs `npm ci` inside `backend/`.
3. **Config Injection (`substitute-env.js`)**:
   - Reads `backend/database.json` and replaces `${DB_HOST}`, `${DB_PORT}`, `${DB_NAME}`, `${DB_USER}`, and `${DB_PASSWORD}` using GitHub Actions Variables (`vars.*`) and Secrets (`secrets.DB_PASSWORD`).
4. **Execution**:
   - Runs `npm run migrate:up:prod` (`db-migrate up --env prod`) to apply pending SQL/JS migrations to the target PostgreSQL / Neon database.

---

## 4. Production Hosting Note

While `cd-orchestrator.yml` contains legacy Azure Container Apps deployment jobs, the active production site (`https://katta-beta.vercel.app/`) is deployed on **Vercel** with **Neon** PostgreSQL. See [PLATFORM_HOSTING.md](PLATFORM_HOSTING.md) for the live hosting setup.
