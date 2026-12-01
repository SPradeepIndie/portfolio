# Frontend Architecture

The frontend is a **React 19 + TypeScript + Vite** single-page application styled with **Material UI v7**, communicating with the Express backend over `/api/*`.

> Part of the [Overall Architecture](OVERALL_ARCHITECTURE.md).

---

## 1. Directory Structure (`frontend/src/`)

- **`pages/`**: Route-level views (`Home`, `Projects`, `Blogs`, `BlogDetail`, `ResearchPage`, `ResearchDetail`, `More`, `Login`, `Register`, `User`, `PostManagement`).
- **`components/`**: Shared UI components:
  - Layout & chrome: `Layout`, `Header`, `NavBar`, `Footer`, `ThemeToggle`, `LoadingScreen`, `RequireAuth`.
  - Rich blogging: `BlogEditor` (interactive toolbar with headings, text/highlight colors, links, images, and live pre-publish preview) and `BlogContentRenderer` (`react-markdown` + `rehype-raw` + `rehype-sanitize`).
  - Cards (`components/cards/`): `BaseCard` (decorator foundation), `ProjectCard`, `BlogCard`, `ProjectTimelineBar`.
- **`services/`**:
  - `api.ts`: Axios client with JWT token/refresh handling and typed methods for portfolio, projects, blogs, research, auth, settings, and Vercel Blob uploads.
  - `apiCache.ts`: In-memory response caching with invalidation on mutations.
  - `authStorage.ts`: Token persistence helpers.
- **`context/` & `hooks/`**: `AuthContext` / `useAuth` and `ThemeContext` / `useThemeMode` (light/dark palette).
- **`theme/`**: MUI v7 theme configuration (`baseTheme.ts`, `palette/light.ts`, `palette/dark.ts`, `components/Button.ts`).
- **`config/features.ts`**: Feature flags (`FEATURES.ENABLE_PDF_UPLOAD`).

---

## 2. Routing Map (`App.tsx`)

- **Public**: `/`, `/projects`, `/blogs`, `/blog/:id`, `/research`, `/research/:id`, `/more`, `/login`, `/register`
- **Protected (`RequireAuth`)**: `/user` (profile), `/posts` (`PostManagement` CMS + `SettingsDialog`)

---

## 3. Card Component Pattern (`components/cards/`)

Cards follow a **decorator / composition pattern** built around `BaseCard`:
- **`BaseCard`**: Provides consistent hover elevation, optional featured badge, image header, category chip, metadata icon-text rows, tag overflow handling (`+N`), and `header` / `children` / `footer` / `actions` slots.
- **`ProjectCard`**: Extends `BaseCard` with `ProjectTimelineBar` (visualizing project milestones and dates), technology chips, and GitHub/Demo links.
- **`BlogCard`**: Extends `BaseCard` with author, publish date, read time, like count, and navigation to `/blog/:id`.

---

## 4. Related Documentation

- **Local Startup**: [HOW_TO_START.md](HOW_TO_START.md)
- **Vercel Blob Integration**: [BLOB_STORAGE_INTEGRATION.md](BLOB_STORAGE_INTEGRATION.md)
