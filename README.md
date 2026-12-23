# Student Task Tracker

A full-stack CRUD app for keeping track of study tasks. You can add, edit, delete and search tasks, filter them by status or priority, and mark a task Done or Pending with one click.

## Features

- Add, edit and delete tasks, with form checks and a confirmation before deleting
- One-click Done or Pending, with a count of pending tasks
- 14-day planner: see what is due each day and choose a day to filter the list
- Tasks grouped as Overdue, Today, Next 7 days, Later and Done
- List or board view. On the board, drag a task to Done or Pending
- Search titles and descriptions, filter by status or priority, and sort by due date, priority or newest
- Copy a task, or delete all completed tasks at once
- Quick due dates (Today, Tomorrow, In a week) and character counters in the form
- Keyboard shortcuts: N adds a task, / moves to the search box
- Totals, overdue count and a progress bar
- Export the shown tasks to a file that opens in Excel
- Sidebar with tasks due today, the next 7 days and each priority, with counts
- Focus timer: 25 or 15 minutes for a chosen task, or a 5-minute break
- Dark mode by default, with a light mode that is saved for the next visit
- Works on phones and computers

## Links and stack

- **Live app:** https://abdullah-task-tracker.vercel.app
- **Live API:** https://abdullah-task-tracker-api.vercel.app/api/tasks

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express (separate API server)
- **Database:** Firebase Cloud Firestore

## Run the project

You need Node.js 22 or newer and a Firebase project with Firestore turned on.

**1. Backend**

```
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in the Firebase values. They come from Firebase console > Project settings > Service accounts > Generate new private key. Put the private key on one line inside double quotes. Then run:

```
npm start
```

The API runs on http://localhost:5000.

**2. Frontend** (in a second terminal)

```
cd frontend
npm install
```

Copy `.env.example` to `.env`, then run:

```
npm run dev
```

Open http://localhost:5173.

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /api/health | 200 | |
| GET | /api/tasks | 200 | 500 |
| GET | /api/tasks/:id | 200 | 404, 500 |
| POST | /api/tasks | 201 | 400, 500 |
| PUT | /api/tasks/:id | 200 | 400, 404, 500 |
| PATCH | /api/tasks/:id | 200 | 400, 404, 500 |
| DELETE | /api/tasks/:id | 200 | 404, 500 |

Example body:

```json
{
  "title": "Revise database notes",
  "description": "Chapters 4 to 6",
  "priority": "Medium",
  "dueDate": "2026-12-28",
  "status": "Pending"
}
```

PUT needs every field. PATCH accepts only the fields you want to change.

## Test the API

With `backend/.env` filled in, run `npm test` inside `backend`. The tests use the real database and delete the task they create.
