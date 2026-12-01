# Overall System Architecture

This document describes the business requirements, functional requirements, and high-level technical architecture of the **Katta Tech Portfolio** platform, connecting the [Frontend Architecture](FRONTEND_ARCHITECTURE.md) and [Backend Architecture](BACKEND_ARCHITECTURE.md).

---

## 1. Business Requirements & Value Addition

- **Unified Personal Brand & Showcase**: Presents developer identity, skills, career timeline, engineering projects, technical blogs, and research publications in one cohesive web application.
- **Self-Managed Content Platform (CMS)**: Eliminates static-site rebuilds for every new post—authenticated owners can create, edit, hide, feature, and categorize Blogs, Projects, and Research items directly through `/posts` (`PostManagement`), backed by PostgreSQL.
- **Interactive Rich Publishing**: Supports rich blog authoring (headings, text/highlight colors, links, images, code blocks) with a live pre-publish preview (`BlogEditor` + `BlogContentRenderer`) so formatting matches the published article.
- **Serverless Cost Efficiency**: Runs on Vercel (Static Edge + Serverless Functions) and Neon (Serverless PostgreSQL with scale-to-zero), keeping idle infrastructure cost near zero.

---

## 2. Functional Requirements

| Domain | Implemented Capabilities |
|---|---|
| **Portfolio Showcase** | Home overview (`/`) fetching aggregated profile, skills, featured projects, experience, and contact info from `GET /api/portfolio`. |
| **Projects** | Project listing (`/projects`) with category filtering, featured badges, tech stack tags, and `ProjectTimelineBar` milestones. |
| **Blogs** | Blog listing (`/blogs`) & detail view (`/blog/:id`) with category/tag filters, rich Markdown + sanitized HTML rendering, optional PDF embedding, and like counter (`POST /api/blogs/:id/like`). |
| **Research** | Research archive (`/research`, `/research/:id`) for papers and technical publications. |
| **Contact** | Public contact submission (`POST /api/contact`) and authenticated admin message inbox (`/api/contact/messages`). |
| **Authentication & Admin** | JWT access + refresh token authentication (`/login`, `/register`, `/user`), role-based access (`admin`, `user`), and dynamic category/tag settings (`/api/settings`). |
| **Blob Storage (Feature-Flagged)** | Direct browser-to-Vercel-Blob PDF uploads via `@vercel/blob/client`, controlled by `FEATURES.ENABLE_PDF_UPLOAD` in `frontend/src/config/features.ts`. |

---

## 3. Overall Architecture Diagram

```mermaid
flowchart LR
  User["Visitor / Admin Browser"] -->|"HTTPS"| VercelEdge["Vercel Edge Network"]

  subgraph Vercel["Vercel Platform"]
    VercelEdge -->|"Static SPA (/*)"| SPA["React 19 + Vite + MUI v7\n(frontend/dist)"]
    VercelEdge -->|"/api/* rewrite"| ApiBridge["Serverless Entry\n(api/index.js)"]
    ApiBridge --> Express["Express 5 API\n(backend/server.js)"]
  end

  SPA -->|"REST /api/* (Axios + Cache)"| ApiBridge
  SPA -.->|"Direct Upload (when enabled)"| VercelBlob["Vercel Blob CDN\n(@vercel/blob)"]
  Express -->|"Token Exchange"| VercelBlob
  Express -->|"SQL via pg Pool (SSL)"| Neon["Neon Serverless PostgreSQL"]
```

---

## 4. Component Deep-Dives

- **[Frontend Architecture](FRONTEND_ARCHITECTURE.md)**: React 19, TypeScript, Vite, Material UI v7, `BlogEditor`, `BlogContentRenderer`, `BaseCard` decorator hierarchy, API caching, and Auth/Theme contexts.
- **[Backend Architecture](BACKEND_ARCHITECTURE.md)**: Express 5 MVC/Service/Model layering, route map, JWT middleware, rate limiting, Swagger OpenAPI (`/api/docs`), and Neon `pg` pool configuration.
- **[Platform & Cloud Hosting](PLATFORM_HOSTING.md)**: Vercel routing (`vercel.json`), Neon DB, and production environment variables.
- **[Blob Storage Integration](BLOB_STORAGE_INTEGRATION.md)**: Vercel Blob client upload flow (`BLOB_READ_WRITE_TOKEN`).
- **[Database Migrations](MIGRATION_SETUP.md)**: Versioned PostgreSQL schema management with `db-migrate`.
- **[CI/CD Pipeline](CICD_PIPELINE.md)**: GitHub Actions workflows for PR validation, migrations, and deployment orchestration.
