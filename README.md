# Mini Task Tracker

A full-stack task management app built with React, Express, Node.js, and MongoDB Atlas.

## Features
- Create tasks with a required title and optional due date
- View tasks and filter by `todo`, `in-progress`, or `done`
- Update task status
- Delete tasks
- Basic API validation and helpful error responses
- Responsive dashboard UI

## Tech stack
- Frontend: React, Vite, Axios, CSS
- Backend: Node.js, Express, Mongoose
- Database: MongoDB Atlas

## Prerequisites
Install Node.js (LTS) and npm. Create a MongoDB Atlas free cluster and database user, and allow your development IP in Network Access.

## Setup

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private; it is gitignored.

Start the API:
```bash
npm run dev
```
API defaults to `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Optionally copy `.env.example` to `.env` and set `VITE_API_URL` to the backend URL. For local use it defaults to `http://localhost:5000`.

Run:
```bash
npm run dev
```
Vite prints the local frontend URL (usually `http://localhost:5173`).

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | List tasks |
| GET | `/tasks?status=todo` | Filter tasks by status |
| POST | `/tasks` | Create task |
| PATCH | `/tasks/:id` | Update title, status, or dueDate |
| DELETE | `/tasks/:id` | Delete task |

Allowed statuses: `todo`, `in-progress`, `done`.

Example create request:
```json
{
  "title": "Prepare project demo",
  "status": "todo",
  "dueDate": "2026-12-05"
}
```

## Screenshots
Add screenshots of the running app here before submitting. Suggested filenames:
- `screenshots/dashboard.png`
- `screenshots/tasks.png`

You can embed them after capturing:
```md
![Dashboard](screenshots/dashboard.png)
```

## Git commit history
Make several meaningful commits as you develop (rather than a single upload), for example:
1. Initialize task tracker project
2. Create Express REST API for tasks
3. Connect MongoDB and implement task CRUD
4. Build React task tracker interface
5. Implement task filtering and status updates
6. Add validation and project documentation

## Deployment
### Vercel
1. Import this repository in Vercel with the repository root as the project root.
2. For persistent tasks, add `MONGODB_URI` in the project's Environment Variables for the environments you will deploy. Do not commit the URI.
3. Deploy. The root `vercel.json` builds the Vite frontend and routes `/tasks` requests to the serverless Express API.

Without `MONGODB_URI`, the API uses temporary in-memory storage; tasks may be lost when Vercel restarts the function. The frontend and API share the same origin, so `VITE_API_URL` is not required.

### Render
This repository includes a Render Blueprint for deploying the frontend and API together:

1. In Render, create a new Blueprint Instance and select this GitHub repository.
2. Before deploying, set `MONGODB_URI` to your MongoDB Atlas connection string in Render's environment settings. Keep it private; do not commit it.
3. Deploy the Blueprint. Render builds the frontend and serves it from the Express app; the frontend calls the API on the same origin.

Render provides `PORT` automatically. For local development, the frontend continues to use `http://localhost:5000` unless `VITE_API_URL` is set.

## Notes
This project uses MongoDB for persistent tasks. Without MongoDB configured, the backend uses temporary in-memory storage that does not persist across restarts.
