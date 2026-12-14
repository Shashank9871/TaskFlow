# TaskFlow

TaskFlow is a full-stack MERN (MongoDB, Express, React, Node.js) task management application designed to help you create, organize, filter, search, and track tasks in a single responsive dashboard backed by MongoDB Atlas.

---

## Main Features

- **Full Task CRUD**: Create tasks with a title, description, priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), and optional due date; edit any task; and delete tasks with an explicit confirmation modal.
- **Quick Status Updates**: Change a task's status directly from its card dropdown without opening the edit form.
- **Live Search & Filtering**: Search tasks by title (case-insensitive) and filter by status and priority, with a quick filter reset.
- **Task Statistics Summary**: Displays total, pending, in-progress, and completed task counts computed from MongoDB; clicking any summary card filters the list by that status.
- **Overdue Indicators**: Highlights uncompleted tasks whose due date has passed.
- **Clear UI States & Validation**: Includes loading, empty, and retryable error states on the frontend, plus client- and server-side validation with HTTP `400`/`404` JSON responses.

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, `@vitejs/plugin-react`, CSS3 (custom properties, responsive Grid/Flexbox) |
| **Backend** | Node.js (ES modules), Express 5, Mongoose 9, CORS, dotenv, Nodemon |
| **Database** | MongoDB Atlas |

---

## Folder Structure

```text
TaskFlow/
├── .gitignore
├── package.json
├── README.md
├── backend/
│   ├── .env                  # Local secrets (ignored by Git)
│   ├── .env.example          # Environment variable template
│   ├── package.json
│   ├── package-lock.json
│   ├── Server.js             # Express entry point, /api/health, MongoDB connection
│   ├── controllers/
│   │   └── taskController.js # Task CRUD, filtering, stats, and error handling
│   ├── models/
│   │   └── Task.js           # Mongoose Task schema and validation rules
│   └── routes/
│       └── taskRoutes.js     # /api/tasks REST route definitions
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.jsx           # Main dashboard state and layout
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── taskApi.js    # Fetch wrapper for http://localhost:5000/api/tasks
        ├── components/
        │   ├── DeleteConfirmModal.jsx
        │   ├── FilterBar.jsx
        │   ├── StatsGrid.jsx
        │   ├── TaskCard.jsx
        │   └── TaskFormModal.jsx
        └── utils/
            └── taskHelpers.js # Date formatting, overdue check, status/priority constants
```

---

## Prerequisites

- **Node.js** (v18 or later recommended; project runs with Node.js ES modules)
- **npm**
- **MongoDB Atlas** cluster (or a MongoDB connection string)

> **Windows PowerShell Note:** If PowerShell execution policy blocks `npm.ps1`, run `npm.cmd` instead of `npm` (or use Command Prompt).

---

## Installation and Setup

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

---

## Environment Variable Setup

Do **not** commit real credentials to version control. `.env` files are excluded by `.gitignore`.

1. Copy the template file in `backend/`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   *(On Windows PowerShell: `Copy-Item backend\.env.example backend\.env`)*

2. Open `backend/.env` and replace the placeholder with your MongoDB Atlas connection string:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
   PORT=5000
   ```

3. **Frontend API URL (optional):** By default, the frontend connects to `http://localhost:5000`. To point it at a different backend URL, set `VITE_API_URL` in `frontend/.env` (e.g., `VITE_API_URL=http://localhost:5000`).

---

## Running the Application

Open two terminals in the project root (`TaskFlow/`):

**Terminal 1 — Start the Backend (port `5000`):**
```bash
npm run dev:backend
```
*(Or inside `backend/`: `npm run dev` for Nodemon auto-reload, or `npm start` for standard Node.)*

**Terminal 2 — Start the Frontend (port `5173`):**
```bash
npm run dev:frontend
```
*(Or inside `frontend/`: `npm run dev`.)*

Once both servers are running, open **http://localhost:5173** in your browser.

### Additional Root Scripts

- `npm run start:backend` — Start the backend with `node`
- `npm run build:frontend` — Build the production frontend bundle into `frontend/dist/`
- `npm run preview:frontend` — Preview the production frontend build locally

---

## API Endpoints

Base URL: `http://localhost:5000`

### Health Check

- **`GET /api/health`**  
  Verifies the backend API is running.
  ```json
  {
    "success": true,
    "message": "TaskFlow API is running!"
  }
  ```

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | Retrieve all tasks (supports optional `?status=`, `?priority=`, `?search=` query parameters) plus overall `stats` |
| `GET` | `/api/tasks/:id` | Retrieve a single task by MongoDB ObjectId |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update one or more fields of an existing task |
| `PATCH` | `/api/tasks/:id` | Partially update a task (used by the UI for quick status updates) |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |

#### Example Request Bodies

**`POST /api/tasks`**
```json
{
  "title": "Prepare sprint review",
  "description": "Summarize completed tickets and demo notes",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-25"
}
```

**`PUT /api/tasks/:id`**
```json
{
  "title": "Prepare sprint review slides",
  "description": "Include metrics and roadmap",
  "priority": "Medium",
  "status": "In Progress",
  "dueDate": "2026-12-28"
}
```

**`PATCH /api/tasks/:id`**
```json
{
  "status": "Completed"
}
```

#### Error Responses

Validation failures, invalid ObjectIds, invalid date formats, and malformed JSON payloads return HTTP `400`, while unknown routes or nonexistent task IDs return HTTP `404`:
```json
{
  "success": false,
  "message": "Task title is required",
  "errors": [
    {
      "field": "title",
      "message": "Task title is required"
    }
  ]
}
```

---

## MongoDB Data Storage

Tasks are stored in MongoDB Atlas via Mongoose (`backend/models/Task.js`, mapped to the `tasks` collection):

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `title` | `String` | Required, trimmed, 1–120 characters |
| `description` | `String` | Optional, trimmed, max 1000 characters, default `""` |
| `priority` | `String` | Enum: `Low`, `Medium`, `High`; default `Medium` |
| `status` | `String` | Enum: `Pending`, `In Progress`, `Completed`; default `Pending` |
| `dueDate` | `Date` | Optional (`null` if omitted) |
| `createdAt` / `updatedAt` | `Date` | Managed automatically via Mongoose `timestamps: true` |

Summary counters (`total`, `pending`, `inProgress`, `completed`) are computed on the server directly from MongoDB using `Task.countDocuments()` so the dashboard totals remain accurate even when search or filters are active.

---

## Testing Instructions

### 1. Build Verification (Frontend)
```bash
npm run build:frontend
```

### 2. Backend API Verification
With the backend running on `http://localhost:5000`:

**Health check:**
```bash
curl http://localhost:5000/api/health
```

**Create a task:**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Verify API\",\"description\":\"Test persistence\",\"priority\":\"High\",\"status\":\"Pending\",\"dueDate\":\"2026-12-25\"}"
```

**List and filter tasks:**
```bash
curl "http://localhost:5000/api/tasks?status=Pending&priority=High&search=Verify"
```

**Update status / delete task** (replace `<TASK_ID>` with the returned `_id`):
```bash
curl -X PATCH http://localhost:5000/api/tasks/<TASK_ID> \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"Completed\"}"

curl -X DELETE http://localhost:5000/api/tasks/<TASK_ID>
```

**Validation check (expects HTTP `400`):**
```bash
curl -i -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"\"}"
```

### 3. Manual UI Verification
1. Start both servers and open `http://localhost:5173`.
2. Create a task via **+ New Task** and test empty-title validation.
3. Verify the task appears in the grid and updates the stats cards.
4. Search by title, filter by status/priority, and click **Clear filters**.
5. Change task status from the card dropdown, edit the task via **Edit**, and reload the page to confirm MongoDB persistence.
6. Delete the task using **Delete** and confirm inside the confirmation modal.
7. Check browser DevTools Console/Network and both server terminals for any errors.

---

## Screenshots

> Add your screenshots to a folder such as `docs/screenshots/` and replace the placeholder paths below.

- **Dashboard Overview**  
  `![TaskFlow Dashboard](docs/screenshots/dashboard.png)`
- **Create / Edit Task Modal**  
  `![Create or Edit Task Modal](docs/screenshots/task-modal.png)`
- **Filtered View & Delete Confirmation**  
  `![Filter and Delete Confirmation](docs/screenshots/filter-and-delete.png)`

---

## Known Limitations

- **No Authentication**: TaskFlow is a single-workspace task manager without user accounts, login, or role-based access control.
- **No Automated Test Runner Configured**: `backend/package.json` currently uses the default placeholder `"test"` script (`Error: no test specified`) and the frontend does not include a unit/E2E test runner such as Vitest or Playwright.
