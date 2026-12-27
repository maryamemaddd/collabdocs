# CollabDocs

A full-stack collaborative document management and rich-text editing SaaS application inspired by Google Docs.

## Live Deployment

- **Frontend (Vercel):** https://collabdocs-app-sigma.vercel.app
- **Backend API (Vercel):** https://collabdocs-api.vercel.app
- **Health Check:** https://collabdocs-api.vercel.app/api/health
- **GitHub Repository:** https://github.com/maryamemaddd/collabdocs

## Core Features

- **Authentication:** User registration, login, JWT-based route protection, and quick demo account sign-in.
- **Document Management:** Create, rename, edit, auto-save, reopen, and delete documents. Separate **My Documents** and **Shared with Me** sections with live title search.
- **Rich Text Editor:** Tiptap editor with Font Family (live hover preview), Font Size (live hover preview), Text & Highlight Colors, Text Alignment (Left/Center/Right/Justify, per-line), Bold, Italic, Underline, Strikethrough, Subscript, Superscript, Clear Formatting, Headings (H1–H3), Bullet & Numbered Lists, Tables (`10×8` hover grid + custom rows/cols, `+Row↑`, `+Row↓`, `-Row`, `+Col←`, `+Col→`, `-Col`, `Merge`, `Split`, `Header`, floating `Left/Center/Right/Delete` bar, and draggable column/row borders), Images (upload button, drag-and-drop, clipboard paste, 8-point aspect-ratio/free resizing, drag-to-move, `Left/Center/Right` alignment, and delete), Undo/Redo, and debounced auto-save with live status (`Saved`, `Saving...`, `Unsaved`).
- **Comments & Discussions:** Document-level comments, replies, resolve/reopen, and author/owner deletion.
- **Version History:** Automatic debounced snapshots (max once every 2 minutes), version preview, and safe restoration (snapshots current state before restoring).
- **Find & Replace:** In-document search, match counter, next/previous navigation, single replace, and replace all.
- **Live Document Statistics:** Real-time word count, character count, paragraph count, and estimated reading time.
- **File Upload & Export:**
  - **Upload:** `.txt`, `.md`, and Microsoft Word `.docx` files (up to 5MB, parsed via `mammoth`) converted into editable rich-text documents.
  - **Export:** Microsoft Word (`.docx` via `docx`), PDF (print-ready), Markdown (`.md`), and Plain Text (`.txt`).
  - **Limitations:** Complex Word-only layouts (e.g., floating text boxes, custom page headers/footers, or embedded charts) are simplified or omitted during `.docx` import/export.
- **Sharing & Direct Permissions:** Share documents by email with `viewer` or `editor` roles, update collaborator permissions directly, or remove access. All permissions are enforced on the backend.
- **Light & Dark Mode:** Persistent theme toggle across all pages, modals, and the editor canvas.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router, Axios, Tiptap, Framer Motion, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `multer`
- **Testing:** Jest + Supertest (backend), Vitest + React Testing Library (frontend)
- **Deployment:** Vercel (Frontend SPA + Backend Serverless Functions) & MongoDB Atlas

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/collabdocs?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=5
```

Seed demo accounts (optional, local/dev):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Configure `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:
```bash
npm run dev
```

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Owner (Alice) | `alice@collabdocs.dev` | `password123` |
| Collaborator (Bob) | `bob@collabdocs.dev` | `password123` |

## Running Tests

```bash
# Backend tests (Jest + Supertest)
cd backend
npm test

# Frontend tests (Vitest + React Testing Library)
cd frontend
npx vitest run
```
