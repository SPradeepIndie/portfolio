# Platform & Cloud Hosting

This portfolio is deployed as a serverless full-stack application using **Vercel** for compute/CDN, **Neon** for serverless PostgreSQL, and **Vercel Blob** for binary object storage.

---

## 1. Cloud Architecture Overview

| Layer | Provider | How It Runs |
|---|---|---|
| **Frontend (SPA)** | **Vercel** | Built from `frontend/` via `npm --prefix frontend install && npm --prefix frontend run build` and served from `frontend/dist` as static assets on Vercel's Edge Network. |
| **Backend API** | **Vercel Serverless Functions** | Root `api/index.js` wraps `backend/server.js` (Express 5) as a serverless handler. `vercel.json` rewrites `/api/(.*)` to `/api`, while all other routes fall back to `/index.html` for React Router. |
| **Database** | **Neon Serverless PostgreSQL** | Connected via `pg` (`Pool`) in `backend/config/db.js` with SSL enabled for non-local hosts and a `15000ms` connection timeout to accommodate Neon scale-to-zero cold starts. |
| **Object Storage** | **Vercel Blob** | Connected via `@vercel/blob` (`BLOB_READ_WRITE_TOKEN`) for direct browser-to-CDN PDF uploads. See [BLOB_STORAGE_INTEGRATION.md](BLOB_STORAGE_INTEGRATION.md). |

---

## 2. Routing & Build Configuration (`vercel.json`)

- **`buildCommand`**: `npm --prefix frontend install && npm --prefix frontend run build`
- **`outputDirectory`**: `frontend/dist`
- **Rewrites**:
  1. `/api/(.*)` → `/api` (`api/index.js` normalizes `req.url` to ensure it starts with `/api` and delegates to the Express app).
  2. `/(.*)` → `/index.html` (supports client-side routing across `/projects`, `/blogs`, `/research`, `/posts`, etc.).

---

## 3. Required Production Environment Variables (Vercel)

Configure these in the Vercel Project Settings:
- **Database (Neon)**: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL=true`
- **Authentication**: `JWT_SECRET`, `JWT_REFRESH_SECRET` (and optional token expiry settings)
- **CORS / Frontend**: `FRONTEND_URL` (e.g., `https://katta-beta.vercel.app`)
- **Blob Storage**: `BLOB_READ_WRITE_TOKEN` (injected automatically when a Vercel Blob store is linked)

---

## 4. Running Locally

If you want to run the entire stack on your local machine instead of the cloud deployment, follow [HOW_TO_START.md](HOW_TO_START.md) and use [`scripts/start-whole.sh`](../scripts/start-whole.sh).
