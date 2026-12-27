# CollabDocs — Assessment Submission

- **Candidate:** Maryam Emad
- **Project Name:** CollabDocs
- **GitHub Repository:** https://github.com/maryamemaddd/collabdocs
- **Live Frontend URL:** https://collabdocs-app-sigma.vercel.app
- **Live Backend URL:** https://collabdocs-api.vercel.app

## Main Implemented Features

1. **Authentication & Security:** Register, login, JWT-protected routes, `bcryptjs` password hashing, and one-click demo login.
2. **Document Management:** Create, rename, edit, auto-save, reopen, delete, live title search, and separate **My Documents** / **Shared with Me** views.
3. **Rich Text Editor (Tiptap):** Bold, Italic, Underline, Headings (H1–H3), Bullet & Numbered Lists, Undo/Redo, and debounced auto-save with status indicator.
4. **Collaboration & Permissions:** Email-based sharing, direct `Viewer` / `Editor` role switching (`PATCH /api/documents/:id/share/:userId`), collaborator removal, and backend-enforced authorization.
5. **Comments & Version History:** Document-level comments with replies and resolve/reopen; debounced version snapshots with preview and safe restore.
6. **Productivity Tools:** Find & Replace, live document statistics (words, characters, paragraphs, reading time), `.txt`/`.md` file upload, and PDF/Markdown/TXT export.
7. **UI/UX:** Light & Dark Mode with `localStorage` persistence, Framer Motion animations, toast notifications, and responsive layouts.

## Test & Build Results

- **Backend (`cd backend && npm test`):** 2 test suites passed, 11 tests passed.
- **Frontend (`cd frontend && npx vitest run`):** 1 test file passed, 1 test passed.
- **Frontend Production Build (`cd frontend && npm run build`):** Succeeded (`tsc && vite build`).

## Known Limitations & Next Improvements

- **Real-Time Co-Editing:** Currently uses debounced auto-save rather than WebSocket/CRDT (Yjs) live cursor syncing.
- **Next Improvements:** Add Yjs WebSocket collaboration for simultaneous multi-user editing, and expand frontend E2E test coverage with Playwright.
