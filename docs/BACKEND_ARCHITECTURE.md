# Portfolio Backend Architecture

The backend is an **Express 5** (ESM) REST API structured with a Controller → Service → Model layering pattern, backed by **Neon Serverless PostgreSQL** and deployed via **Vercel Serverless Functions** (`api/index.js`).

> Part of the [Overall Architecture](OVERALL_ARCHITECTURE.md).

---

## 1. Directory & Layer Structure

- **`api/index.js`**: Vercel serverless entry point that normalizes `req.url` to `/api/*` and delegates to `backend/server.js`.
- **`backend/server.js`**: Configures `helmet`, `cors`, `morgan`, `cookie-parser`, `express.json()`, global & auth rate limiters (`middleware/rateLimiter.js`), Swagger UI (`/api/docs`), and all `/api/*` routes.
- **`backend/controllers/`**: Express routers mapping HTTP endpoints to service handlers (`portfolioController`, `projectController`, `blogController`, `researchController`, `contactController`, `authController`, `userController`, `pdfController`, `settingsController`).
- **`backend/services/`**: Business logic, validation, `asyncHandler` wrapping, and Vercel Blob integration (`blobService.js`).
- **`backend/models/`**: Parameterized PostgreSQL queries via `backend/config/db.js`.
- **`backend/middleware/`**:
  - `auth.js`: JWT verification (`authenticateToken`) and role checks (`authorizeRoles`).
  - `cacheControl.js`: HTTP `Cache-Control` headers for public GET endpoints.
  - `rateLimiter.js`: `globalLimiter` on `/api` and `authLimiter` on `/api/auth`.
  - `errorHandler.js`: `asyncHandler`, `notFound`, and centralized `errorHandler`.
- **`backend/config/db.js`**: `pg.Pool` configuration (`max: 10`, `idleTimeoutMillis: 30000`, `connectionTimeoutMillis: 15000` for Neon cold starts, and SSL enabled for non-local hosts).

---

## 2. Implemented API Route Groups

| Prefix | Controller | Access | Purpose |
|---|---|---|---|
| `/api/health` | `server.js` | Public | API health & version check |
| `/api/docs`, `/api/docs-json` | `api/swagger.js` | Public | Swagger UI & OpenAPI 3.0.3 JSON |
| `/api/portfolio` | `portfolioController.js` | Public | Aggregated profile, skills, top 2 featured projects, experience, contact info |
| `/api/projects` | `projectController.js` | Public GET / Auth CUD | Project CRUD, featured & category filters |
| `/api/blogs` | `blogController.js` | Public GET+Like / Auth CUD | Blog CRUD, category/tag filters, likes, upload URL |
| `/api/research` | `researchController.js` | Public GET / Auth CUD | Research publications CRUD |
| `/api/contact` | `contactController.js` | Public POST+Info / Auth Admin | Contact form submission & admin inbox |
| `/api/auth` | `authController.js` | Public + Auth | Register, login, refresh token, logout, `/me` |
| `/api/admin/users` | `userController.js` | Auth (`admin` for list/create/delete) | User management |
| `/api/admin/pdfs` | `pdfController.js` | Auth | Vercel Blob upload token & PDF metadata management |
| `/api/settings` | `settingsController.js` | Public GET / Auth CUD | Blog & project categories and tags |

---

## 3. Related Documentation

- **Local Startup**: [HOW_TO_START.md](HOW_TO_START.md)
- **Cloud Hosting**: [PLATFORM_HOSTING.md](PLATFORM_HOSTING.md)
- **Vercel Blob Integration**: [BLOB_STORAGE_INTEGRATION.md](BLOB_STORAGE_INTEGRATION.md)
- **Database Migrations**: [MIGRATION_SETUP.md](MIGRATION_SETUP.md)
