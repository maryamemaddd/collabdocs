# AI-Assisted Development Workflow

This document summarizes how AI tools were used to build, debug, and deploy **CollabDocs**, including concrete examples where generated output was verified, modified, or corrected.

## 1. AI Tools Used

- **Antigravity (AI Coding Agent):** Used for scaffolding the monorepo structure, implementing backend Express/Mongoose APIs, building React + Tiptap components, writing automated tests, and automating Vercel CLI deployment.

## 2. How AI Accelerated Implementation

- Rapidly scaffolded the clean separation of `models/`, `controllers/`, `routes/`, and `middleware/` on the backend.
- Generated the Tiptap rich-text editor integration, Tailwind CSS v4 styling, Framer Motion transitions, and Light/Dark Mode theme system.
- Automated repetitive deployment configuration (`vercel.json`, `backend/api/index.js`) and verification runs.

## 3. Examples of Output Modified, Corrected, or Rejected

1. **White Screen Bug (`frontend/src/main.jsx`):**
   - *Issue:* `main.jsx` mounted React to `document.getElementById('app')` while `index.html` defined `<div id="root"></div>`, causing a blank white screen in the browser.
   - *Fix:* Corrected to `document.getElementById('root')` and verified the live render.
2. **Stale Title Closure in Auto-Save (`frontend/src/pages/EditorPage.jsx`):**
   - *Issue:* Tiptap's `onUpdate` callback captured the initial `title` state, risking overwriting a newly renamed title during content edits.
   - *Fix:* Added `titleRef` synchronized with `title` state so debounced auto-save always sends the latest title.
3. **Test Regressions After UI Redesign (`frontend/src/test/LoginPage.test.jsx`):**
   - *Issue:* Adding a responsive desktop+mobile brand header and `ThemeToggle` caused `getByText('CollabDocs')` to fail (multiple elements) and threw `useTheme must be used within ThemeProvider`.
   - *Fix:* Updated the test to use `getAllByText('CollabDocs')` and wrapped `LoginPage` in `ThemeProvider`.
4. **Navbar Logout Placement:**
   - *Adjustment:* Moved the Sign Out button out of the dropdown and sidebar directly into the top navbar (`UserProfileMenu.jsx`) for immediate one-click access.

## 4. Verification Process

- **Automated Tests:** Ran `npm test` (Jest + Supertest) in `backend/` and `npx vitest run` in `frontend/` after every major change.
- **Production Builds:** Verified `npm run build` (`tsc && vite build`) in `frontend/` with zero errors.
- **Live Deployment Checks:** Verified `https://collabdocs-api.vercel.app/api/health` and `https://collabdocs-app-sigma.vercel.app` after deploying to Vercel.
