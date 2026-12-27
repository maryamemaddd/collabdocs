# CollabDocs Architecture

## 1. High-Level Overview

CollabDocs is a monorepo full-stack application with a decoupled React SPA frontend (`frontend/`) and an Express.js REST API (`backend/`) backed by MongoDB Atlas.

```
[ React + Vite SPA ]  ──HTTPS/JSON (JWT)──▶  [ Express.js API ]  ──Mongoose──▶  [ MongoDB Atlas ]
   (Vercel Static)                           (Vercel Functions)
```

## 2. Frontend Architecture (`frontend/src/`)

- **Routing & Guards:** `App.jsx` configures React Router with `ProtectedRoute` guarding `/dashboard` and `/documents/:id`.
- **State & Contexts:**
  - `AuthContext.jsx`: Manages JWT token persistence (`localStorage`), user hydration via `GET /api/auth/me`, login, registration, and logout.
  - `ThemeContext.jsx`: Persists Light/Dark Mode (`collabdocs_theme`) and toggles the `.dark` class on `<html>`.
  - `ToastContext.jsx`: Provides animated toast notifications.
- **API Client (`api/client.js`):** Axios instance configured with `VITE_API_URL`, automatically attaching `Authorization: Bearer <token>` and redirecting to `/login` on `401` responses.
- **Editor (`pages/EditorPage.jsx`):** Uses Tiptap (`StarterKit`, `Underline`, `TextStyle`, `FontFamily`, `FontSize`, `Color`, `Highlight`, `TextAlign`, `Subscript`, `Superscript`, `Table`, `TableRow`, `TableHeader`, `TableCell`, `ResizableImage`, `Placeholder`) with debounced auto-save (`800ms`), `titleRef` to avoid stale closures, live document statistics, `FindReplaceBar`, `CommentsPanel`, `VersionHistoryPanel`, `ShareModal`, and `utils/exportDoc.js` (`.docx` via `docx`, PDF, `.md`, `.txt`). Uploaded/pasted images are stored as base64 Data URLs (2MB limit) within document HTML.

## 3. Backend Architecture (`backend/src/`)

- **Entry Points:**
  - Local: `src/server.js` connects to MongoDB and listens on `0.0.0.0:PORT`.
  - Production (Vercel): `api/index.js` caches the MongoDB connection across serverless invocations and delegates requests to `src/app.js`.
- **Middleware:**
  - `auth.js`: Verifies JWT Bearer tokens and attaches `req.user`.
  - `upload.js`: Multer memory storage restricting uploads to `.txt`, `.md`, and `.docx` (parsed via `mammoth`) up to `MAX_FILE_SIZE_MB` (default `5MB`).
  - `errorHandler.js`: Centralized handling for Multer, Mongoose validation, CastError, and duplicate key errors.
- **Data Models (`models/`):**
  - `User`: `name`, `email` (unique, lowercase), `password` (hashed with `bcryptjs`).
  - `Document`: `title`, `content` (HTML), `owner` (User ref), `collaborators` (`[{ user, role: 'viewer' | 'editor' }]`). Indexed on `owner` and `collaborators.user`.
  - `Comment`: `document` ref, `author` ref, `text`, `resolved`, `replies` (`[{ author, text }]`).
  - `DocumentVersion`: `document` ref, `title`, `content`, `savedBy` ref.

## 4. Authorization & Security

- Every `/api/documents` route requires a valid JWT (`protect` middleware).
- Role resolution (`owner`, `editor`, `viewer`, or `null`) is computed on the backend for every request:
  - **Viewers:** Can read documents, view version history, and post/resolve comments. Cannot edit document content or title.
  - **Editors:** Can edit document content/title and restore versions.
  - **Owners:** Full access, including deleting documents and managing sharing/collaborator roles (`POST /:id/share`, `PATCH /:id/share/:userId`, `DELETE /:id/share/:userId`).
- CORS is restricted to `CLIENT_URL` (supporting comma-separated origins).
