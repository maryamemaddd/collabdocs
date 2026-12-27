# CollabDocs — Assessment Submission

- **Candidate:** Maryam Emad
- **Project Name:** CollabDocs
- **GitHub Repository:** https://github.com/maryamemaddd/collabdocs
- **Live Frontend URL:** https://collabdocs-app-sigma.vercel.app
- **Live Backend URL:** https://collabdocs-api.vercel.app

## Main Implemented Features

1. **Authentication & Security:** Register, login, JWT-protected routes, `bcryptjs` password hashing, and one-click demo login.
2. **Document Management:** Create, rename, edit, auto-save, reopen, delete, live title search, and separate **My Documents** / **Shared with Me** views.
3. **Rich Text Editor (Tiptap):** Font Family & Font Size (live hover preview), Text & Highlight Colors, Alignment, Bold, Italic, Underline, Strikethrough, Subscript, Superscript, Clear Formatting, Headings (H1–H3), Bullet & Numbered Lists, Tables (`10×8` hover grid, custom size, row/col/merge/split controls, draggable borders), Resizable/Movable Images (upload, drop, paste, 8-point resize, alignment, delete), Undo/Redo, and debounced auto-save.
4. **Collaboration & Permissions:** Email-based sharing, direct `Viewer` / `Editor` role switching (`PATCH /api/documents/:id/share/:userId`), collaborator removal, and backend-enforced authorization.
5. **Comments & Version History:** Document-level comments with replies and resolve/reopen; debounced version snapshots with preview and safe restore.
6. **Productivity Tools:** Find & Replace, live document statistics (words, characters, paragraphs, reading time), `.txt`/`.md`/`.docx` file import (via `mammoth`), and `.docx`/PDF/Markdown/TXT export.
7. **UI/UX:** Light & Dark Mode with `localStorage` persistence, Framer Motion animations, toast notifications, and responsive layouts.

## Test & Build Results

- **Backend (`cd backend && npm test`):** 2 test suites passed, 12 tests passed.
- **Frontend (`cd frontend && npx vitest run`):** 1 test file passed, 1 test passed.
- **Frontend Production Build (`cd frontend && npm run build`):** Succeeded (`vite build`).

## Known Limitations & Next Improvements

- **Real-Time Co-Editing & Limitations:** Uses debounced auto-save rather than WebSocket/CRDT (Yjs) live cursor syncing; images are stored as base64 Data URLs (2MB limit) and complex Word-only layouts are simplified on `.docx` import/export.
- **Next Improvements (2–4 hours):** Add Yjs WebSocket collaboration for simultaneous multi-user editing, move image storage to object storage (e.g. S3/Cloudinary), and expand Playwright E2E coverage.
