# AI Career Portal 🚀

A full-stack AI-powered career management platform. Upload your resume, analyse it against job descriptions, track applications, and get personalised career roadmaps — all in one place.

---

## Features

| Feature | Description |
|---|---|
| ✅ JWT Authentication | Register / Login / Persistent sessions / Protected routes |
| ✅ Smart Resume Analyzer | PDF upload → field detection → keyword scoring → ATS score |
| ✅ JD Match Analysis | Upload or paste a JD → matched + missing keywords → ATS % |
| ✅ Role Readiness Score | Pick a target role → see skill gaps, projects, certs |
| ✅ Job Application Tracker | Full CRUD — add, edit, delete, search, filter by status |
| ✅ Dynamic Dashboard | Live stats from MongoDB — jobs, interviews, offers |
| ✅ Resume History | Every analysis saved — view details, expand, delete |
| ✅ AI Career Guidance | Claude API → personalised roadmap, skills, interview prep |
| ✅ Profile Management | Edit profile, skills, links, change password |
| ✅ Toast Notifications | Success, error, warning toasts across the whole app |

---

## Tech Stack

**Frontend:** React 18, Vite, React Router DOM v6, Axios, Lucide React, Tailwind-style CSS  
**Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs, Multer, pdf-parse  
**AI:** Anthropic Claude API (`claude-sonnet-4-20250514`)

---

## Project Structure

```
career-portal/
├── client/
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Global auth state + JWT persistence
│   │   │   └── ToastContext.jsx      # Toast notification system
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx    # Redirects unauthenticated users
│   │   │   ├── Sidebar.jsx           # Navigation sidebar with logout
│   │   │   └── CircularScore.jsx     # SVG circular score ring
│   │   ├── services/
│   │   │   └── api.js                # Axios instance with JWT interceptors
│   │   └── pages/
│   │       ├── Home.jsx              # Landing page
│   │       ├── Login.jsx             # Connected to /api/auth/login
│   │       ├── Register.jsx          # Connected to /api/auth/register
│   │       ├── Dashboard.jsx         # Live stats, charts, recent activity
│   │       ├── Resume.jsx            # Advanced analyzer with tabs
│   │       ├── Jobs.jsx              # Full CRUD job tracker
│   │       ├── Guidance.jsx          # AI career roadmap generator
│   │       └── Profile.jsx           # Edit profile, password, history
│   └── package.json
│
└── server/
    ├── controllers/
    │   ├── authController.js         # Register, Login, GetMe
    │   ├── jobController.js          # CRUD + stats aggregation
    │   ├── profileController.js      # Get, Update, ChangePassword
    │   ├── resumeController.js       # Analyse, JD match, role readiness
    │   ├── resumeHistoryController.js# Get, Delete history entries
    │   └── guidanceController.js     # Claude API integration
    ├── models/
    │   ├── User.js                   # User schema + bcrypt
    │   ├── Job.js                    # Job application schema
    │   └── ResumeHistory.js          # Analysis history schema
    ├── routes/
    │   ├── authRoutes.js
    │   ├── uploadRoutes.js
    │   ├── jobRoutes.js
    │   ├── profileRoutes.js
    │   ├── resumeHistoryRoutes.js
    │   └── guidanceRoutes.js
    ├── middleware/
    │   └── authMiddleware.js         # JWT protect middleware
    ├── server.js                     # Express app + MongoDB connect
    └── package.json
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas URI

### 1. Clone and install

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Configure environment

```bash
# In server/
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/career_portal
JWT_SECRET=your_secret_key_here_make_it_long
CLIENT_URL=http://localhost:5173
ANTHROPIC_API_KEY=sk-ant-...   # Optional — mock data used if missing
```

```bash
# In client/
cp .env.example .env
```

`client/.env` (only needed for production):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Visit **http://localhost:5173**

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Get current user |

### Resume
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/resume/analyse | Optional | Full resume analysis |
| POST | /api/resume/parse-jd | No | Parse JD PDF to text |

### Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/jobs | Yes | List jobs (search/filter/sort) |
| POST | /api/jobs | Yes | Create job |
| PUT | /api/jobs/:id | Yes | Update job |
| DELETE | /api/jobs/:id | Yes | Delete job |
| GET | /api/jobs/stats | Yes | Dashboard stats |

### Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/profile | Yes | Get profile + stats |
| PUT | /api/profile | Yes | Update profile |
| PUT | /api/profile/password | Yes | Change password |

### History
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/history | Yes | Get all analyses |
| GET | /api/history/:id | Yes | Get single entry |
| DELETE | /api/history/:id | Yes | Delete entry |

### Guidance
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/guidance/generate | Yes | Generate AI roadmap |

---

## Deployment

### Backend → Render

1. Push code to GitHub
2. Create a new **Web Service** on Render
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → a long random string
   - `CLIENT_URL` → your Vercel frontend URL
   - `ANTHROPIC_API_KEY` → optional

### Frontend → Vercel

1. Push code to GitHub
2. Create a new project on Vercel
3. Root directory: `client`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable:
   - `VITE_API_URL` → your Render backend URL + `/api`

### MongoDB → Atlas

1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add `0.0.0.0/0` to IP whitelist (or Render's IP)
3. Create a database user
4. Copy the connection string and set as `MONGO_URI`

---

## Resume Description (for your CV)

> **AI Career Portal** | React, Node.js, Express, MongoDB, JWT, Anthropic Claude API  
> Full-stack career management platform featuring AI-powered resume analysis with ATS scoring and JD keyword matching, a CRUD job application tracker, JWT authentication with persistent sessions, dynamic dashboard with live MongoDB aggregations, and Claude API-powered personalised career roadmaps. Deployed on Vercel + Render with MongoDB Atlas.

---

## License

MIT
