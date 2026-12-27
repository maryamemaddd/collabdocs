# CollabDocs

A full-stack collaborative document management and rich-text editing application inspired by Google Docs.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router, Axios, Tiptap Rich Text Editor, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB / Mongoose, JWT Authentication, bcryptjs, Multer
- **Testing:** Jest + Supertest (backend), Vitest + React Testing Library (frontend)

## Features

- **Authentication:** Register, login, JWT-protected routes, and seeded demo accounts.
- **Document Management:** Create, rename, edit, auto-save, reopen, and delete documents. Separate **My Documents** and **Shared with Me** sections with live title search.
- **Rich Text Editor:** Tiptap editor with Bold, Italic, Underline, Headings (H1–H3), Bullet & Numbered Lists, Undo/Redo, and debounced auto-save with visible save status.
- **File Upload:** Upload `.txt` and `.md` files (up to 2MB) and convert them into editable documents.
- **Sharing & Permissions:** Share documents by email with `viewer` or `editor` roles. Permissions are enforced on the backend; only owners can manage sharing or delete documents.

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your MongoDB Atlas (or local MongoDB) connection string and a secure `JWT_SECRET`.

Seed the demo accounts and sample documents:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will be available at `http://localhost:5173`.

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Owner (Alice) | `alice@collabdocs.dev` | `password123` |
| Collaborator (Bob) | `bob@collabdocs.dev` | `password123` |

## Running Tests

**Backend:**
```bash
cd backend
npm test
```

**Frontend:**
```bash
cd frontend
npx vitest run
```
