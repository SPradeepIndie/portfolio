# Katta | Full-Stack Tech Portfolio Platform

A production full-stack developer portfolio and self-managed content platform built with **React 19**, **TypeScript**, **Material UI v7**, **Express 5**, and **Neon Serverless PostgreSQL**, hosted on **Vercel** ([katta-beta.vercel.app](https://katta-beta.vercel.app/)).

---

## Business Model & Purpose

The platform serves as a unified personal brand, technical showcase, and inbound lead-capture hub:
- **Public Showcase**: Visitors explore engineering projects with interactive timelines, technical blog articles, research publications, and career experience.
- **Self-Managed CMS (`/posts`)**: Authenticated owners publish, edit, hide, feature, and categorize content in real time without code changes or static rebuilds.
- **Direct Contact**: Built-in contact form persisting inquiries to PostgreSQL for review in the admin inbox.

---

## Engineering Management (EM) & Value Addition

- **Serverless-First Cost Efficiency**: Deployed on Vercel (Static Edge + Serverless `/api`) and Neon PostgreSQL (scale-to-zero), keeping idle hosting costs at zero while supporting dynamic CMS operations.
- **Interactive Rich Publishing**: Custom `BlogEditor` with headings, text/highlight colors, links, images, and a live pre-publish preview paired with a shared `BlogContentRenderer` (`react-markdown` + `rehype-raw` + `rehype-sanitize`).
- **Clean Layered Architecture**: Monorepo separating the React SPA (`frontend/`), Express MVC/Service/Model API (`backend/`), and Vercel serverless bridge (`api/index.js`).
- **Controlled Schema Evolution**: Versioned, reversible PostgreSQL migrations via `db-migrate` executed explicitly through CLI or GitHub Actions—never implicitly at runtime.
- **Automated Quality Gates**: GitHub Actions CI (`ci-orchestrator.yml`) validates ESLint, TypeScript compilation, Vite production builds, and backend syntax checks on every PR to `main`.

---

## Architecture Overview

```mermaid
flowchart LR
  Browser["Visitor / Admin Browser"] -->|"HTTPS"| Vercel["Vercel Edge & Serverless\n(frontend/dist + api/index.js)"]
  Vercel -->|"SQL (pg Pool + SSL)"| Neon["Neon Serverless PostgreSQL"]
  Browser -.->|"Direct PDF Upload (feature-flagged)"| Blob["Vercel Blob CDN"]
```

For full business requirements, functional specs, and component details, see **[Overall Architecture](docs/OVERALL_ARCHITECTURE.md)**.

---

## Documentation Index

| Document | Description |
|---|---|
| [Overall Architecture](docs/OVERALL_ARCHITECTURE.md) | Business & functional requirements, system diagram, and module links |
| [Frontend Architecture](docs/FRONTEND_ARCHITECTURE.md) | React 19 + Vite + MUI v7 structure, `BlogEditor`, `BaseCard` pattern |
| [Backend Architecture](docs/BACKEND_ARCHITECTURE.md) | Express 5 MVC/Service/Model layers, route map, Neon DB pool, Swagger |
| [Platform & Cloud Hosting](docs/PLATFORM_HOSTING.md) | Vercel SPA + Serverless API, Neon DB, and production env vars |
| [How to Start Locally](docs/HOW_TO_START.md) | Local prerequisites, DB setup, and [`scripts/start-whole.sh`](scripts/start-whole.sh) |
| [CI/CD Pipeline](docs/CICD_PIPELINE.md) | GitHub Actions (`ci-orchestrator`, `migration`, `cd-orchestrator`) |
| [Database Migrations](docs/MIGRATION_SETUP.md) | `db-migrate` workflow, `001`–`006` inventory, and CI/CD execution |
| [Vercel Blob Integration](docs/BLOB_STORAGE_INTEGRATION.md) | `@vercel/blob` direct upload flow and `ENABLE_PDF_UPLOAD` flag |

---

## Quick Start (Local)

```bash
chmod +x scripts/start-whole.sh
./scripts/start-whole.sh
```

See [How to Start Locally](docs/HOW_TO_START.md) for environment variable and PostgreSQL setup details.
