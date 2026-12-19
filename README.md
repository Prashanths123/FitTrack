# FitTrack

A full-stack MERN fitness tracker. Users sign up, log workouts (exercise, sets, reps, duration, date), and see a dashboard of real statistics computed with MongoDB aggregation: weekly totals, a 7-day chart, a workout streak and BMI.

**Live app:** `<VERCEL_URL>` · **API:** `<RENDER_URL>/api/health`

## Features

- **Authentication**: signup, login and session restore (`/api/auth/me`). Passwords are hashed with bcrypt and sessions use JWTs that expire after 7 days.
- **Protected API and pages**: `requireAuth` middleware on the backend, `ProtectedRoute` on the frontend, and automatic logout when the token expires.
- **Workout CRUD**: create, list, get, update and delete workouts. Every query is scoped to the logged-in user (ownership is enforced).
- **Validation**: on the server (status codes 400/401/404/409) and on the client, with clear error messages.
- **Dashboard insights**: one `$facet` aggregation returns weekly workouts, sets, reps and minutes, a per-day breakdown, the all-time total and a consecutive-day streak. BMI comes from the profile.
- **Profile**: view and edit name, height, weight and goal.
- **Tests**: 33 Jest + Supertest API tests against an isolated test database, run in GitHub Actions CI.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite, React Router 7, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Auth | bcryptjs, jsonwebtoken (JWT) |
| Testing | Jest, Supertest, mongodb-memory-server |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |

## Architecture

```mermaid
flowchart LR
    U[Browser] --> FE["React SPA (Vercel)<br/>AuthContext + ProtectedRoute<br/>Axios client (VITE_API_URL)"]
    FE -- "HTTPS + Authorization: Bearer JWT" --> API["Express API (Render)"]
    subgraph API_Layer [Express app]
      API --> CORS[CORS allow-list] --> R{Routes}
      R --> A["/api/auth<br/>signup · login · me"]
      R --> MW[requireAuth middleware<br/>verifies JWT, loads user]
      MW --> W["/api/workouts<br/>CRUD scoped to req.user"]
      MW --> D["/api/dashboard/stats<br/>$facet aggregation"]
    end
    A --> DB[(MongoDB Atlas<br/>users · workouts)]
    W --> DB
    D --> DB
```

**Request flow:** the frontend stores the JWT in `localStorage`, and an Axios interceptor adds it to every request. `requireAuth` verifies the signature and expiry, loads the user (without the password hash) and attaches it as `req.user`. Every workout query filters by `{ user: req.user._id }`.

### Project structure

```
backend/
  app.js                 Express app (CORS, routes, error handler) – imported by tests
  server.js              Loads env, connects DB, starts server
  config/db.js           Mongoose connection
  middleware/requireAuth.js
  models/User.js         password has select:false + toJSON strips it
  models/Workout.js      user ref + index {user, date}
  routes/authRoutes.js   signup, login, GET/PUT me
  routes/workoutRoutes.js
  routes/dashboardRoutes.js
  utils/validate.js
  tests/                 Jest + Supertest
frontend/
  src/api/client.js      Axios instance + JWT interceptors
  src/context/AuthContext.jsx
  src/components/ProtectedRoute.jsx, Navbar.jsx, Footer.jsx
  src/Pages/             Home, Login, Signup, Dashboard, Workout, Profile
```

## API Documentation

Base URL: `http://localhost:5000/api` (local) or `<RENDER_URL>/api` (production). Routes marked 🔒 need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/auth/signup` | `name, email, password` (min 6), optional `height` (50–300), `weight` (20–500), `goal` | `201 { token, user }` | 400 validation, 409 email exists |
| POST | `/auth/login` | `email, password` | `200 { token, user }` | 400 missing fields, 401 invalid credentials |
| GET 🔒 | `/auth/me` | – | `200 { user }` | 401 |
| PUT 🔒 | `/auth/me` | any of `name, height, weight, goal` | `200 { user }` | 400, 401 |

### Workouts 🔒

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/workouts` | `exercise` (≤60 chars), `sets` (1–100), `reps` (1–1000), `duration` minutes (1–600), optional `date` | `201 workout` | 400, 401 |
| GET | `/workouts` | – | `200 [workouts]`, newest first | 401 |
| GET | `/workouts/:id` | – | `200 workout` | 400 bad id, 401, 404 |
| PUT | `/workouts/:id` | any subset of the fields above | `200 workout` | 400, 401, 404 |
| DELETE | `/workouts/:id` | – | `200 { message, id }` | 400, 401, 404 |

If a workout belongs to another user, the API returns **404** (not 403), so other users' IDs can't be probed.

### Dashboard 🔒

`GET /dashboard/stats` returns:

```json
{
  "weekly": { "workouts": 4, "sets": 10, "reps": 88, "duration": 80 },
  "daily": [{ "date": "2026-12-12", "workouts": 0, "duration": 0 }],
  "streak": 3,
  "allTime": { "workouts": 5, "duration": 140 },
  "bmi": 22.5
}
```

`daily` always has 7 entries. "Weekly" means the last 7 days including today (UTC). `GET /api/health` returns `{ "status": "ok" }`.

Example:

```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"secret123"}'
```

## Local Setup

Prerequisites: Node.js 20+ and a MongoDB connection string (an Atlas free tier or a local `mongod`).

```bash
git clone https://github.com/Prashanths123/FitTrack.git
cd FitTrack
```

**Backend**

```bash
cd backend
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000
```

**Frontend** (in a second terminal)

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev               # http://localhost:5173
```

**Tests**

```bash
cd backend
npm test
```

By default the tests start an in-memory MongoDB (`mongodb-memory-server`), which is downloaded on first run. To use your own server instead, set `MONGO_URI_TEST=mongodb://127.0.0.1:27017`. Each test file then uses its own temporary database and drops it afterwards. The tests never touch `MONGO_URI`.

## Environment Variables

**backend/.env**

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/fittrack` |
| `JWT_SECRET` | Long random secret used to sign JWTs | output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origins (comma-separated) | `http://localhost:5173,https://<app>.vercel.app` |
| `MONGO_URI_TEST` | *(optional, tests only)* external test MongoDB | `mongodb://127.0.0.1:27017` |

**frontend/.env**

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend base URL (no trailing slash) | `https://<api>.onrender.com` |

`.env` files are git-ignored. Only the `.env.example` files are committed.

## Deployment

1. **MongoDB Atlas**: create a free cluster and a database user. Under Network Access, allow `0.0.0.0/0` (Render's free tier has no static IP). Copy the connection string and add `/fittrack` as the database name.
2. **Render (backend)**: New → Blueprint, then pick this repo (it uses `render.yaml`). You can also create a Web Service with root directory `backend`, build command `npm ci --omit=dev` and start command `npm start`. Set `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` (your Vercel URL). Check that `<RENDER_URL>/api/health` returns `{"status":"ok"}`.
3. **Vercel (frontend)**: import the repo and set the root directory to `frontend` (the Vite preset is detected). Set `VITE_API_URL=<RENDER_URL>` and deploy. `vercel.json` rewrites all paths to `index.html`, so deep links like `/dashboard` work.
4. Go back to Render and make sure `CLIENT_URL` matches the exact Vercel origin (no trailing slash), then redeploy.

| Service | URL |
|---|---|
| Frontend (Vercel) | `<VERCEL_URL>` |
| Backend (Render) | `<RENDER_URL>` |

> Render's free tier sleeps after 15 minutes of inactivity, so the first request can take about 30–50 s.

## Security Notes

- Secrets live only in environment variables. `.env` and `node_modules` are untracked.
- bcrypt (cost 10) hashes passwords. The hash has `select: false` and is stripped from any JSON response.
- Login returns the same message for an unknown email and a wrong password.
- CORS only allows origins listed in `CLIENT_URL`.
- The API only accepts whitelisted fields, so a client can't set or overwrite a workout's `user`.
