# MeetMyFaculty Compass

A full-stack academic-support website starter for the **3 modules × 4 features = 12 functional requirements** project structure. It uses React + Vite, Node.js + Express, MongoDB + Mongoose, and JWT authentication.

## Technology stack

- Frontend: React, Vite, Axios, and browser localStorage for Demo Mode
- Backend: Node.js, Express, Mongoose, bcryptjs, JSON Web Tokens, Helmet, CORS, and rate limiting
- Database: MongoDB Community Server or MongoDB Atlas

## Team ownership

The requirements-based ownership map is maintained in [`docs/MODULE_OWNERSHIP.md`](docs/MODULE_OWNERSHIP.md): Fatin owns Functions 1, 4, 5, and 9; Makib owns Functions 2, 6, 8, and 10; Rafin owns Functions 3, 7, 11, and 12. Module 3 remains intentionally placeholder-only for now. MongoDB mode is the default; set `VITE_DEMO_MODE=true` only when you intentionally want browser-only demo data.

## Backend architecture

The Express backend uses beginner-friendly layers: `routes/` define endpoints and access rules; `controllers/` translate requests into responses; `services/` contain MongoDB queries and feature logic; `models/` define database documents; `middlewares/` provide authentication, roles, logging, and error responses. This keeps all 12 Compass functions and endpoint paths unchanged while making the code easier to explain and maintain.

## Project modules and feature mapping

Module 1 implements secure role-based access, academic profiles, the faculty resource hub, and the public forum. Module 2 implements the course/faculty network, private support requests, meeting management, and the academic progress tracker. Module 3 is reserved for the later AI/search work and Functions 11–12; its screens are placeholders only at this stage.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Community Server or a MongoDB Atlas connection string

## 1. Configure MongoDB

Start MongoDB locally, or create a database in MongoDB Atlas and copy its connection string.

## 2. Configure and run the backend

Open a terminal in the `server` directory:

```bash
cd server
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Edit `server/.env` and replace the `MONGO_URI` value with your MongoDB Atlas connection string. Set a long, private `JWT_SECRET` value. The database name in the example URI is `meetmyfaculty`; MongoDB will create the database and collections when the first records are inserted.

Install dependencies, optionally insert sample records, and start the backend:

```powershell
npm.cmd install
# Run this only if you want the sample/demo accounts and records:
npm.cmd run seed
npm.cmd run dev
```

The seed script clears existing project collections before inserting demo records. Do not run it against a database containing real data. If you want an empty database, skip the seed command and register your own accounts.

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## 3. Configure and run the frontend

Open a second terminal:

```bash
cd client
cp .env.example .env
npm.cmd install
npm.cmd run dev
```

For Windows PowerShell, copy the environment file with `Copy-Item .env.example .env`. The provided client example sets `VITE_DEMO_MODE=false`, so the app uses the MongoDB-backed API. Restart Vite after changing the environment file.

Open `http://localhost:5173` in your browser.

## Demo accounts

All demo accounts use the password `Compass@123` after running the seed command.

| Role | Email |
|---|---|
| Student | `student@demo.edu` |
| Faculty | `faculty@demo.edu` |
| Faculty 2 | `faculty2@demo.edu` |
| Administrator | `admin@demo.edu` |

The seed command clears the project's collections before inserting demo records. **Do not run it on a database containing real or important data.**

## Main API routes

| Area | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Profile | `GET /api/profile`, `PUT /api/profile` |
| Concerns | `POST /api/concerns`, `GET /api/concerns/mine` |
| Anonymous questions | `GET /api/concerns/anonymous`, `POST /api/concerns/:id/answer`, `POST /api/concerns/:id/convert` |
| Faculty matching | `GET /api/faculty/recommendations/:concernId` |
| Cases | `POST /api/cases`, `GET /api/cases`, `GET /api/cases/:id` |
| Case actions | `PATCH /api/cases/:id/status`, `POST /api/cases/:id/notes`, `PUT /api/cases/:id/summary` |
| Escalation | `POST /api/cases/:id/escalate`, `PATCH /api/cases/:id/reassign` |
| Recovery plan | `POST /api/cases/:id/tasks`, `PATCH /api/cases/:id/tasks/:taskId`, `POST /api/cases/:id/resources` |
| Meetings | `GET /api/meetings`, `POST /api/meetings`, `PATCH /api/meetings/:id/status` |
| Progress | `GET /api/progress`, `GET /api/dashboard` |
| Feedback | `POST /api/feedback`, `GET /api/feedback` |

Protected routes require an `Authorization: Bearer <token>` header. The frontend adds the token automatically after login.

## Matching approach

The initial recommender uses a transparent weighted score:

- Topic expertise: 40%
- Course relevance: 25%
- Availability information: 20%
- Workload balance: 15%

These are demonstration weights, not a scientifically validated model. The topic detector starts with a small editable keyword dictionary in `server/src/utils/topicMatcher.js`. A real NLP/ML model should only be claimed after training and evaluation.

## Important project notes

- The application is a working academic-project MVP, not an officially integrated university system.
- Use institutional single sign-on only after receiving university approval and integration credentials.
- Use HTTPS, secure deployment secrets, backups, proper email verification, and a formal privacy review before production deployment.
- Anonymous questions hide the student name in the faculty question inbox. The authenticated system still associates the question with its owner so the student can see responses and convert the question into a private case.
- Meeting requests are submitted by students and confirmed by faculty. The current MVP does not connect to a live university timetable or Google Calendar.
- File upload, WhatsApp/Telegram integration, live calendar synchronization, and advanced ML are not included in this MVP; they can be added as later enhancements.
- Demo credentials are for local demonstration only. Change or remove them before deployment.

## Troubleshooting

**MongoDB connection error**
- For Atlas, confirm the cluster is running, the database user/password are correct, and your current IP is allowed under Network Access.
- Check `MONGO_URI` in `server/.env`; URL-encode special characters in the database password (for example, `@` becomes `%40`).
- For Atlas, allow your development IP address and use the correct database user credentials.

**Frontend cannot connect to the API**
- Confirm the server is running on port `5000`.
- Check `client/.env` contains `VITE_API_URL=http://localhost:5000/api`.
- Restart the Vite server after changing `.env`.

**Login fails**
- Run `npm run seed` in `server` to create demo accounts.
- Use one of the demo emails and password `Compass@123`.

## Folder structure

```text
MeetMyFacultyCompassProject/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── context/        # Authentication context
│   │   ├── services/       # Axios API client
│   │   ├── App.jsx         # Role-based workspace and feature pages
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── server/                 # Express + MongoDB backend
│   ├── config/             # MongoDB connection
│   ├── controllers/        # HTTP request and response handling
│   ├── middlewares/        # JWT, role checks, logging, and errors
│   ├── models/             # Mongoose models
│   ├── routes/             # REST API endpoints only
│   ├── services/           # MongoDB queries and feature logic
│   ├── utils/              # Topic detection, matching, and helpers
│   ├── app.js              # Express application setup
│   ├── server.js           # Database connection and HTTP startup
│   └── seed.js             # Demo data
│   ├── .env.example
│   └── package.json
└── docs/                   # Project documentation
```

## Full Demo Mode (No MongoDB)

A browser-local Full Demo Mode is included. See `FULL_DEMO_MODE.md` and `DEMO_ACCOUNTS.md` for the exact Windows commands and complete demo credentials. In this mode, run only the client with `npm.cmd install` and `npm.cmd run dev`; do not start the server or configure MongoDB.


## MongoDB-Free Demo Login

The frontend demo uses browser localStorage as its mock API and requires no MongoDB or backend server. Use the named student and faculty demo accounts listed in `DEMO_ACCOUNTS.md` (password for each: `Compass@123`).

Start frontend from `client`: `npm.cmd install` then `npm.cmd run dev`. For the optional Express server, run `npm.cmd install` and `npm.cmd run dev` in `server`; MongoDB is not required to start it in demo mode.

## JWT and role security

After a successful real-backend login, the client sends `Authorization: Bearer <token>`. The `protect` middleware verifies the JWT and loads the active user. `allowRoles` then limits student, faculty, and administrator actions without exposing password hashes in normal responses.

## MongoDB Atlas and Real Mode setup

1. Create a MongoDB Atlas account, create a free M0 cluster, then create a database user.
2. In Atlas **Network Access**, add your current IP address. Copy the Node.js connection string.
3. In PowerShell, run `cd server`, then `Copy-Item .env.example .env`. Set `MONGO_URI` to the Atlas string and set a long private `JWT_SECRET`. Never commit `.env`.
4. Run `npm.cmd install`, `npm.cmd run seed`, then `npm.cmd run dev`. You should see `MongoDB connected` and a server URL.
5. In another PowerShell window, run `cd client`, `Copy-Item .env.example .env`, set `VITE_DEMO_MODE=false`, then run `npm.cmd install` and `npm.cmd run dev`.

The common Atlas issues are an IP address not being allowed, an incorrect database password, or an incorrect `MONGO_URI`. If the client cannot connect, confirm that `VITE_API_URL` matches the server URL. If PowerShell blocks `npm`, use `npm.cmd` as shown above.

## API testing checklist

Open `http://localhost:3000/api/health` after starting Real Mode. Use Postman or Thunder Client to test signup, login, `GET /api/auth/me`, faculty directory, forum posts, faculty resources, resource-access approval, counseling requests, private support requests, and admin account approval. Send `Authorization: Bearer <token>` to protected routes. Valid requests return `success: true`; an unauthenticated request returns 401 and a role-restricted request returns 403 with a readable message.

## Request flow

```text
React frontend → Axios API request → Express route → Controller → Service
→ Mongoose model → MongoDB → JSON response → React UI update
```

## GitHub push instructions

Use PowerShell from the project folder. Never run `git add .env`.

```powershell
git status
git add .
git commit -m "Build MeetMyFaculty backend and API"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

If the remote already exists, use `git remote set-url origin YOUR_GITHUB_REPOSITORY_URL`. For later pushes, use `git status`, `git add .`, `git commit -m "Describe your update"`, and `git push`. The included `.gitignore` excludes `node_modules`, `.env`, build output, and coverage files. Never add a MongoDB URI, JWT secret, or real password to Git.
