# Bigyan's To-Do App

Week 8 full-stack To-Do application: a **React (Vite)** frontend and a **Node.js + Express + MongoDB (Mongoose)** backend with **JWT authentication**, built on the Week 7 REST API. Every user has a private task list.

## Features

- **Authentication:** signup, login, logout; name, email and bcrypt-hashed password; JWT generation, verification and expiry handling.
- **JWT in memory:** the token is stored only in React memory (never `localStorage`). Axios automatically attaches `Authorization: Bearer <token>` to every request.
- **Protected dashboard:** `/` redirects to `/login` when there is no token; a `401` (expired/invalid token) logs the user out automatically.
- **Task management:** create (title, description, due date), edit, toggle `isCompleted`, delete with confirmation (removed from the UI only after the server confirms), statistics (total, completed, pending), loading skeletons and success/error notification bars.
- **Validation:** on both frontend and backend.
- **Individual task ownership:** every task stores the `user` id and all queries are filtered by the logged-in user.

## Tech Stack

| Layer    | Technology                                                 |
| -------- | ---------------------------------------------------------- |
| Frontend | React 18, Vite, React Router, Axios, plain CSS             |
| Backend  | Node.js, Express, Mongoose, bcryptjs, jsonwebtoken, dotenv |
| Database | MongoDB (`bigyans-mongodb` container, database `bigyans_todo_app`) |

## Project Structure

```
Bigyans-Todo-App/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/db.js
│       ├── models/User.js, Task.js
│       ├── middleware/auth.js, errorHandler.js, notFound.js
│       ├── controllers/authController.js, taskController.js
│       └── routes/authRoutes.js, taskRoutes.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js          (dev proxy: /api -> http://localhost:5000)
    └── src/
        ├── main.jsx, App.jsx, api.js, styles.css
        ├── context/AuthContext.jsx
        ├── components/ProtectedRoute.jsx, Notification.jsx, Skeleton.jsx, TaskForm.jsx, TaskCard.jsx
        └── pages/Login.jsx, Signup.jsx, Dashboard.jsx
```

## Prerequisites

- Node.js 20.19+ (Mongoose 9 requirement) and npm
- MongoDB running on port 27017 — this project reuses the existing `bigyans-mongodb` container from Week 7 with a **separate database** (`bigyans_todo_app`), so the Week 7 database is untouched.

## 1. Database Setup & Initialization Proof

```bash
# Start the existing MongoDB container (if it is not already running)
podman start bigyans-mongodb

# Check it is listening on 27017
podman ps --filter name=bigyans-mongodb
```

The backend connects to `mongodb://127.0.0.1:27017/bigyans_todo_app`. Database and collections (`users`, `tasks`) are created automatically on first use.

**Verify the connection (initialization proof):**

```bash
# Backend startup log prints:
# MongoDB connected: 127.0.0.1:27017 (database: bigyans_todo_app)

# After signing up and creating a task in the app, inspect MongoDB directly:
podman exec -it bigyans-mongodb mongosh

> show dbs
bigyans_todo_app   ...
> use bigyans_todo_app
> db.users.find().pretty()     # user document with a bcrypt-hashed password
> db.tasks.find().pretty()     # task documents with "user" owner id
```

## 2. Environment Variables

Copy `backend/.env.example` to `backend/.env` and adjust if needed:

| Variable         | Description                              | Example                                        |
| ---------------- | ---------------------------------------- | ---------------------------------------------- |
| `PORT`           | Backend server port                      | `5000`                                         |
| `MONGODB_URI`    | MongoDB connection string (Week 8 DB)    | `mongodb://127.0.0.1:27017/bigyans_todo_app`   |
| `JWT_SECRET`     | Secret used to sign and verify JWTs      | `change-this-to-a-long-random-secret-string`   |
| `JWT_EXPIRES_IN` | Token lifetime (expiry)                  | `1d`                                           |

### JWT Secret Configuration

`JWT_SECRET` must be a long random string. Generate one and paste it into `backend/.env`:

```bash
openssl rand -hex 32
```

Tokens are signed with this secret on signup/login (`jsonwebtoken`) and verified by the `protect` middleware on every protected route. Expired or invalid tokens receive `401` with a clear message.

## 3. Installation & Startup

**Terminal 1 — backend (http://localhost:5000):**

```bash
cd backend
npm install
cp .env.example .env    # then edit JWT_SECRET
npm run dev             # or: npm start
```

**Terminal 2 — frontend (http://localhost:5173):**

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** → sign up → you are logged in automatically and taken to the dashboard.

> The Vite dev server proxies every `/api` request to `http://localhost:5000`, so no CORS setup is required.

## API Endpoints

| Method | Endpoint             | Auth | Description                                  |
| ------ | -------------------- | ---- | -------------------------------------------- |
| POST   | `/api/auth/signup`   | –    | Register (name, email, password) → token     |
| POST   | `/api/auth/login`    | –    | Log in → token                               |
| GET    | `/api/auth/me`       | JWT  | Current logged-in user                       |
| GET    | `/api/tasks`         | JWT  | Own tasks as a direct JSON array (`?completed=true\|false` optional) |
| POST   | `/api/tasks`         | JWT  | Create a task → `201`                        |
| GET    | `/api/tasks/:id`     | JWT  | One own task (404 if missing / not owned)    |
| PATCH  | `/api/tasks/:id`     | JWT  | Update title/description/isCompleted/dueDate → `200` |
| DELETE | `/api/tasks/:id`     | JWT  | Delete an own task → `200`                   |

All protected routes require the header `Authorization: Bearer <token>`. Errors return `{ "success": false, "message": "..." }` with the right status code (`400`, `401`, `404`, `409`, `500`).

## Notes

- The JWT is kept in memory only, so refreshing the page logs the user out — this is intentional for the assignment requirement ("store JWT in memory") and keeps the client free of token storage.
- Passwords are hashed with `bcryptjs` (10 salt rounds) and never returned in API responses.
- Database `bigyans_todo_app` is separate from the Week 7 `bigyans_todo` database.
