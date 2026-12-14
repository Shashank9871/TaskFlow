# AI / Code0 Usage Log — TaskFlow

This document records the real development, review, and verification tasks performed while building **TaskFlow**.

> **Environment Note:** Although `C:\Users\shashank\.code0` exists on the local machine, no `code0` CLI command, Marketplace plugin, or MCP server was exposed inside the IDE agent runtime. All entries below reflect **actual prompts run and verified in this IDE agent session**—no external Code0 CLI outputs have been fabricated. If you also run standalone prompts in the Code0 application, paste their actual outputs in the optional section at the bottom before committing.

---

## Task 1 — Review & Improve the Mongoose `Task` Schema

- **Prompt Given:**
  > Review my existing Mongoose Task model (`backend/models/Task.js`). Analyze the existing schema and identify missing validations or potential issues. Check `title`, `description`, `priority`, `status` and `dueDate` fields. Suggest improvements for data validation, default values, and error prevention. Keep the schema simple and suitable for a beginner-level MERN project.
- **Actual Result & Changes Applied:**
  - Identified that `priority` and `status` lacked `required: true`, which allowed explicit `null` values to bypass Mongoose `enum` validation. Added `required: [true, "Priority is required"]` and `required: [true, "Status is required"]` alongside existing defaults (`"Medium"` and `"Pending"`).
  - Added a `set` normalizer on `description` (`value == null ? "" : value`) so explicit `null` values normalize to an empty string instead of storing `null`.
  - Added an explicit `validate` check on `dueDate` rejecting invalid `Date` instances while preserving support for past dates on overdue tasks.
  - Added schema indexes (`{ status: 1, priority: 1, createdAt: -1 }` and `{ createdAt: -1 }`) matching the controller's filter and sort queries.
- **Verification:**
  - `node --check backend/models/Task.js` passed.
  - Live MongoDB Atlas API checks confirmed `POST` with `priority: null` or `status: null` returned HTTP `400`, `PATCH` with `status: null` returned HTTP `400`, and `POST` with `description: null` returned HTTP `201` with `description: ""`.
- **Files Affected:**
  - `backend/models/Task.js`

---

## Task 2 — Backend Error Handling, Startup Guard & Script Casing Fix

- **Prompt / Goal:**
  > Audit backend API error handling, startup configuration, and cross-platform script execution (`backend/package.json`, `backend/Server.js`, `backend/controllers/taskController.js`).
- **Actual Result & Changes Applied:**
  - Updated `backend/package.json` scripts from `server.js` to `Server.js` to match the actual filename on case-sensitive filesystems (Linux/macOS) as well as Windows.
  - Added an explicit startup guard in `backend/Server.js` checking for `process.env.MONGODB_URI` before calling `mongoose.connect()`.
  - Added `CastError` handling in `createTask` and `updateTask` inside `backend/controllers/taskController.js` to return HTTP `400` instead of `500` on invalid field types.
- **Verification:**
  - `node --check` passed on `backend/Server.js`, `backend/controllers/taskController.js`, and `backend/routes/taskRoutes.js`.
  - Live backend smoke test (`npm.cmd --prefix backend run start`) connected to MongoDB Atlas and verified `GET /api/health`, `POST /api/tasks`, `PUT /api/tasks/:id`, and `DELETE /api/tasks/:id`.
- **Files Affected:**
  - `backend/package.json`
  - `backend/Server.js`
  - `backend/controllers/taskController.js`
  - `README.md`

---

## Task 3 — Frontend Async Race-Condition Guard & Production Build Check

- **Prompt / Goal:**
  > Review React ↔ Express state synchronization in `frontend/src/App.jsx` and verify the production Vite build.
- **Actual Result & Changes Applied:**
  - Added `latestRequestRef` in `frontend/src/App.jsx` inside `loadTasks` so slower responses from earlier search/filter requests cannot overwrite newer state.
- **Verification:**
  - `npm.cmd --prefix frontend run build` (`vite build`) transformed 36 modules and produced `frontend/dist/` with zero errors.
  - *(Note: Interactive Chrome browser automation could not run in this environment because Chrome remote debugging was not enabled; manual browser verification at `http://localhost:5173` is recommended.)*
- **Files Affected:**
  - `frontend/src/App.jsx`

---

## Task 4 — Repository Hygiene, Secrets Audit & Documentation

- **Prompt / Goal:**
  > Prepare TaskFlow for GitHub submission with `.gitignore`, `.env.example`, secret scanning, and `README.md`.
- **Actual Result & Changes Applied:**
  - Created `.gitignore` excluding `node_modules/`, `.env`, `.env.local`, `.env.*.local`, `*.pem`, `*.key`, `dist/`, `build/`, `.vite/`, and logs.
  - Created `backend/.env.example` with placeholder-only `MONGODB_URI` and `PORT` values.
  - Created `README.md` documenting setup, scripts, API endpoints, MongoDB schema, testing instructions, screenshot placeholders, and known limitations.
- **Verification:**
  - `git check-ignore -v` confirmed `.env`, `backend/.env`, `frontend/.env`, `backend/node_modules`, `frontend/node_modules`, `frontend/dist`, `*.key`, and `*.pem` are excluded.
  - Source-code scan confirmed no real passwords, credentials, or MongoDB connection strings appear in tracked files.
- **Files Affected:**
  - `.gitignore`
  - `backend/.env.example`
  - `README.md`
  - `CODE0_USAGE.md`

---

## Optional: Standalone Code0 App Sessions

If you run additional prompts directly inside the standalone Code0 desktop/CLI tool, record them below:

```markdown
### Standalone Task — <Title>
- **Prompt:** <Exact prompt entered in Code0>
- **Result:** <Summary of Code0's actual response and what was applied>
- **Verification:** <Tests run after applying>
- **Files Affected:** <List of files>
```
