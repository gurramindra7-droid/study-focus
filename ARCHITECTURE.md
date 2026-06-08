# 🏗️ Study Focus — Production Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          🌐 USERS' BROWSERS                                 │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │               🔌 Chrome Extension (Manifest V3)                      │  │
│  │                                                                      │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │  │
│  │  │  POPUP   │  │   AUTH   │  │ANALYTICS │  │   BACKGROUND     │    │  │
│  │  │ popup.js │  │ auth.js  │  │analytic.js│  │   (Service Wkr)  │    │  │
│  │  │          │  │          │  │          │  │                  │    │  │
│  │  │ ▶ Start  │  │ Login    │  │ Total    │  │ Timer (25min)    │    │  │
│  │  │ ⏹ Stop  │  │ Register │  │ Today    │  │ Site Blocking    │    │  │
│  │  │ 🚨 Exit │  │          │  │ Week     │  │ Unlock Code OTP  │    │  │
│  │  └──────────┘  └──────────┘  └────┬─────┘  │ Session Sync     │    │  │
│  │                                    │         └────────┬─────────┘    │  │
│  │  ┌─────────────────────────────────┘                  │              │  │
│  │  │  ┌─────────────┐  ┌──────────────┐  ┌──────────┐  │              │  │
│  │  │  │   OPTIONS   │  │   BLOCKED    │  │CONTENT   │  │              │  │
│  │  │  │ options.js  │  │  blocked.js  │  │ script   │  │              │  │
│  │  │  │ Manage      │  │ Unlock code  │  │Check     │  │              │  │
│  │  │  │ Block List  │  │ Emergency    │  │Focus     │  │              │  │
│  │  └──────────────┘  └──────────────┘  └──────────┘  │              │  │
│  │                                                      │              │  │
│  │  ┌───────────────────────────────────────────────────┘              │  │
│  │  │  ⚙️ config.js — CONFIG.API_URL (points to backend)               │  │
│  │  └──────────────────────────────────────────────────────────────────┘  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                       │
│                HTTPS (REST API calls via fetch())                          │
│                                    │                                       │
└────────────────────────────────────┼───────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                  ☁️ RENDER.COM (Web Service - Free Tier)                    │
│                                                                             │
│  Node.js (Express 5)                                                        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                      📦 Express Server                               │   │
│  │                                                                      │   │
│  │  GET  /api                  → Health check                           │   │
│  │  POST /api/auth/register    → Create account (bcrypt hash)           │   │
│  │  POST /api/auth/login       → Authenticate (JWT token)               │   │
│  │  GET  /api/session          → Get analytics (JWT protected)          │   │
│  │  POST /api/session          → Save session (JWT protected)           │   │
│  │                                                                      │   │
│  │  Middleware:                                                         │   │
│  │    • cors()                    → Allows all origins                   │   │
│  │    • express.json()            → Parses JSON bodies                   │   │
│  │    • verifyToken (JWT)         → Protects /session routes             │   │
│  │                                                                      │   │
│  │  Environment Variables (from Render Dashboard):                      │   │
│  │    • PORT=10000                → Set by Render                        │   │
│  │    • MONGO_URI=...             → From MongoDB Atlas                   │   │
│  │    • JWT_SECRET=...            → Your secret key                      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                    │                                       │
│                        Mongoose (ODM)                                      │
│                                    │                                       │
└────────────────────────────────────┼───────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                     🍃 MONGODB ATLAS (M0 Free Tier)                        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                         📁 Database: studyfocus                       │   │
│  │                                                                      │   │
│  │  ┌────────────────────────────┐    ┌────────────────────────────┐    │   │
│  │  │    👤 users Collection      │    │    📊 sessions Collection   │    │   │
│  │  │                            │    │                            │    │   │
│  │  │  {                        │    │  {                        │    │   │
│  │  │    _id: ObjectId,         │    │    _id: ObjectId,         │    │   │
│  │  │    name: String,          │    │    userId: ObjectId,      │    │   │
│  │  │    email: String (unique),│    │    date: String,          │    │   │
│  │  │    password: String       │    │    duration: Number,      │    │   │
│  │  │      (bcrypt hashed),     │    │    timestamp: Number,     │    │   │
│  │  │    createdAt: Date        │    │  }                        │    │   │
│  │  │  }                        │    │                            │    │   │
│  │  └────────────────────────────┘    └────────────────────────────┘    │   │
│  │                                                                      │   │
│  │  Network: Allow all IPs (0.0.0.0/0) for Render access               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

## 📡 Data Flow

```
USER ACTION              EXTENSION                     BACKEND              DATABASE
───────────              ──────────                    ───────              ────────
Register/Login ─────►  auth.js fetch() ───────►  POST /api/auth ───────►  users collection
                              ◄───────────────  JWT token ◄────────────  User saved

Start Focus    ─────►  background.js timer (25:00)
                              │
Blocked Site   ─────►  chrome.tabs.onUpdated ──►  blocked.html (redirect)
                              │
Timer Done     ─────►  OTP Code generated
                              │
Complete       ─────►  saveSession() ──────────►  POST /api/session ────►  sessions collection
                              │                    (JWT protected)
View Analytics ─────►  analytics.js fetch() ────►  GET /api/session ────►  sessions collection
                              │                    (JWT protected)
```

## 🔐 Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │     │Extension │     │ Backend  │     │ MongoDB  │
│ Browser  │     │          │     │          │     │          │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                 │                │                 │
     │  POST credentials               │                 │
     │────────────────►│  POST /api/auth/register        │
     │                 │───────────────►│                 │
     │                 │                │  Save user      │
     │                 │                │───────────────►│
     │                 │                │◄───────────────│
     │                 │◄───────────────│ { message }     │
     │◄────────────────│                │                 │
     │                 │                │                 │
     │  POST credentials               │                 │
     │────────────────►│  POST /api/auth/login           │
     │                 │───────────────►│                 │
     │                 │                │  Check bcrypt   │
     │                 │                │  Sign JWT       │
     │                 │◄───────────────│ { token, user } │
     │  Store token    │                │                 │
     │◄────────────────│                │                 │
     │                 │                │                 │
     │  Save session   │                │                 │
     │                 │  POST /api/session               │
     │                 │  Authorization: Bearer <token>   │
     │                 │───────────────►│                 │
     │                 │                │ Verify JWT      │
     │                 │                │───────────────►│
     │                 │◄───────────────│ { session }     │
```

## 🌐 Production URLs

| Component | URL | Notes |
|-----------|-----|-------|
| Backend API | `https://study-focus-api.onrender.com` | On Render |
| Health Check | `https://study-focus-api.onrender.com/api` | Check if running |
| MongoDB | `mongodb+srv://...mongodb.net/studyfocus` | On MongoDB Atlas |
| Extension | `chrome-extension://<id>/popup.html` | Loaded locally |
