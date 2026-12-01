# Vercel Blob Storage Integration

The application connects to **Vercel Blob** (`@vercel/blob`) as its cloud object storage service for PDF uploads, bypassing Vercel Serverless Function request body limits (supporting files up to 50MB) and serving files from Vercel's global CDN.

---

## 1. How Vercel Blob Is Connected

1. **Vercel Project Link**: A Vercel Blob store is connected to the Vercel project, which injects `BLOB_READ_WRITE_TOKEN` into the runtime environment.
2. **Backend Token Exchange (`backend/services/blobService.js`)**:
   - `handleBlobUpload` uses `handleUpload` from `@vercel/blob/client` to issue short-lived, authenticated client upload tokens.
   - Restricts `allowedContentTypes` to `['application/pdf']` and `maximumSizeInBytes` to `50 * 1024 * 1024` (50MB).
   - `deleteBlob` safely deletes blobs via `del()` from `@vercel/blob` after verifying the URL hostname belongs to `vercel-storage.com`.
3. **Frontend Direct Upload (`frontend/src/services/api.ts`)**:
   - `apiService.uploadPdf` calls `upload()` from `@vercel/blob/client`, pointing `handleUploadUrl` to `POST /api/admin/pdfs/upload-url/request`.
   - The browser streams the file directly to Vercel Blob, receives the permanent public CDN URL (`https://...public.blob.vercel-storage.com/...`), and persists the metadata + SHA-256 hash in Neon PostgreSQL via `POST /api/admin/pdfs/upload`.

---

## 2. Current Feature Flag Status

In `frontend/src/config/features.ts`:

```ts
export const FEATURES = {
  ENABLE_PDF_UPLOAD: false,
} as const;
```

- When `ENABLE_PDF_UPLOAD` is `false`, PDF upload controls are hidden in `PostManagement.tsx` and the app operates purely with Neon PostgreSQL text/rich-markdown content.
- Set `ENABLE_PDF_UPLOAD: true` (with `BLOB_READ_WRITE_TOKEN` configured) to re-enable PDF uploads in the UI.

---

## 3. Related Code Paths

- **Backend Blob Service**: `backend/services/blobService.js`
- **Backend PDF Routes & Service**: `backend/controllers/pdfController.js`, `backend/services/pdfService.js`
- **Frontend Upload Client**: `frontend/src/services/api.ts` (`uploadPdf`, `deletePdf`)
- **Feature Flag**: `frontend/src/config/features.ts`
