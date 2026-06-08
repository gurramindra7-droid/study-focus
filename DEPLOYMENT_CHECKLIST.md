# 🚀 Study Focus — Production Deployment Checklist

## 📋 Overview

This checklist covers deploying the **Study Focus** full-stack Chrome Extension to production. The backend goes to **Render**, the database to **MongoDB Atlas**, and the extension is loaded manually in **Chrome**.

---

## ✅ Phase 1: Pre-Deployment (Code Preparation)

| # | Task | Done? | Notes |
|---|------|-------|-------|
| 1 | ✅ `package.json` has `"start": "node server.js"` script | | Added |
| 2 | ✅ `.gitignore` created (ignores `node_modules/`, `.env`, etc.) | | Added |
| 3 | ✅ `.env.example` created with all required variables | | Added |
| 4 | ✅ `Procfile` created in `study-focus-Backend/` | | Added |
| 5 | ✅ `config.js` created in extension with `CONFIG.API_URL` | | Added |
| 6 | ✅ `server.js` uses `dotenv.config({ path: __dirname + '/.env' })` | | Fixed |
| 7 | ✅ Extension files reference `CONFIG.API_URL` instead of hardcoded localhost | | Fixed |
| 8 | ✅ Git repo initialized and committed | | Done |
| 9 | [ ] Create a GitHub repository and push | **NEXT** |

---

## ✅ Phase 2: MongoDB Atlas Setup

| # | Task | Button Clicks |
|---|------|--------------|
| 1 | Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) | — |
| 2 | Click **"Try Free"** → Sign up or Log in | 🖱️ Sign up with Google/GitHub |
| 3 | Click **"Create a Cluster"** → Choose **M0 Free Tier** | 🖱️ Select M0 Sandbox (FREE) |
| 4 | Choose a **Cloud Provider** & **Region** (e.g., AWS / us-east-1) | 🖱️ Select region close to Render |
| 5 | Click **"Create Cluster"** (takes 1-3 minutes) | 🖱️ Wait for deployment |
| 6 | Once ready, click **"Browse Collections"** → **"Add My Own Data"** | 🖱️ Create database named `studyfocus` |
| 7 | Go to **"Database Access"** under Security (left sidebar) | 🖱️ Security → Database Access |
| 8 | Click **"Add New Database User"** | 🖱️ |
| 9 | Set username (e.g., `studyfocus_user`) and password (use **Autogenerate Secure Password**) | 🖱️ Copy password somewhere safe! |
| 10 | Set privileges to **"Read and write to any database"** | 🖱️ Select "Atlas Admin" role |
| 11 | Click **"Add User"** | 🖱️ |
| 12 | Go to **"Network Access"** under Security | 🖱️ Security → Network Access |
| 13 | Click **"Add IP Address"** → **"Allow Access from Anywhere"** (`0.0.0.0/0`) | 🖱️ This allows Render to connect |
| 14 | Click **"Confirm"** | 🖱️ |
| 15 | Go to **"Databases"** → Click **"Connect"** on your cluster | 🖱️ Databases → Connect |
| 16 | Click **"Connect your application"** | 🖱️ |
| 17 | Copy the connection string (looks like `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/...`) | 📋 **Copy this** |
| 18 | Replace `<username>` and `<password>` with your database user credentials | 📝 Edit the string |
| 19 | Replace the database name with `studyfocus` at the end | 📝 e.g., `...mongodb.net/studyfocus?retryWrites=true...` |

### 📦 Your Production MongoDB URI:
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/studyfocus?retryWrites=true&w=majority
```

---

## ✅ Phase 3: Render Backend Deployment

| # | Task | Button Clicks |
|---|------|--------------|
| 1 | Go to [render.com](https://render.com) | — |
| 2 | Click **"Get Started"** → Sign up with **GitHub** | 🖱️ Use GitHub (easiest) |
| 3 | Verify your email if needed | 📧 |
| 4 | Click **"New +"** → **"Web Service"** | 🖱️ Dashboard → New → Web Service |
| 5 | **Connect your GitHub account** → Select the `study-focus` repository | 🖱️ Find and select your repo |
| 6 | **Configure the service:** | |
| | - **Name:** `study-focus-api` | 🖱️ Type the name |
| | - **Region:** Choose closest to you | 🖱️ Select region |
| | - **Branch:** `main` | 🖱️ |
| | - **Root Directory:** `study-focus-Backend` | ⚠️ **CRITICAL: Set this!** |
| | - **Runtime:** `Node` | 🖱️ |
| | - **Build Command:** `npm install` | 🖱️ (default) |
| | - **Start Command:** `node server.js` | 🖱️ (from Procfile) |
| | - **Plan:** **Free** | 🖱️ |
| 7 | Click **"Create Web Service"** | 🖱️ |
| 8 | First build will fail — that's expected! Go to **"Environment"** tab | 🖱️ Dashboard → Your Service → Environment |
| 9 | Click **"Add Environment Variable"** and add these: | |

### Environment Variables to Set on Render:

| Variable | Value | Notes |
|----------|-------|-------|
| `MONGO_URI` | `mongodb+srv://...` (your Atlas URI) | ⚠️ Must use the production Atlas URI |
| `JWT_SECRET` | `your_strong_random_secret_here` | Generate a strong random string |
| `PORT` | `10000` | Render sets this automatically |

10. Click **"Save Changes"** → Go to **"Manual Deploy"** → **"Deploy Latest Commit"** | 🖱️ Re-deploy
11. Wait for the build to complete (check the **Logs** tab) | ⏳ ~2-3 minutes
12. Once deployed, copy the **URL** from the dashboard (e.g., `https://study-focus-api.onrender.com`) | 📋 **Copy this URL**
13. Test the health endpoint: Visit `https://study-focus-api.onrender.com/api` in your browser | 🌐 Should see: `{"message": "Study Focus API is running ✅"}`

---

## ✅ Phase 4: Update Chrome Extension for Production

| # | Task | Details |
|---|------|---------|
| 1 | Open `study-focus-extension/config.js` | 📝 |
| 2 | Change the `API_URL` to your Render URL | Replace `http://localhost:5000/api` with `https://study-focus-api.onrender.com/api` |
| 3 | Save the file | ✅ |
| 4 | Open Chrome → Go to `chrome://extensions` | 🌐 |
| 5 | Enable **"Developer mode"** (toggle in top-right) | 🖱️ |
| 6 | Click **"Load unpacked"** | 🖱️ |
| 7 | Select the `study-focus-extension` folder | 🖱️ Browse and select |
| 8 | The extension should appear in your toolbar | ✅ |
| 9 | Click the extension → Click **"Login to sync sessions"** | 🖱️ |
| 10 | **REGISTER** a new account (or login if already registered) | 📝 Test the full auth flow |
| 11 | Start a **Focus Session** → Wait for it to complete | ⏱️ ~25 minutes or stop early |
| 12 | Check **Analytics** → Verify session data appears | 📊 |

---

## ✅ Phase 5: Post-Deployment Validation

| # | Test | How to Verify | Status |
|---|------|--------------|--------|
| 1 | Health Check | `GET https://study-focus-api.onrender.com/api` → `{ "message": "Study Focus API is running ✅" }` | [ ] |
| 2 | User Registration | Submit Register form → "Account created! Please login." | [ ] |
| 3 | User Login | Submit Login form → Redirects back to extension | [ ] |
| 4 | JWT Token | Login returns `token` field → stored in `chrome.storage.local` | [ ] |
| 5 | Save Session | Complete focus session → Session saved to MongoDB | [ ] |
| 6 | Get Analytics | Open Analytics page → Shows stats from server | [ ] |
| 7 | Site Blocking | Start focus → Try visiting blocked site → Redirects to blocked.html | [ ] |
| 8 | Unlock Code | Complete session → Enter code → Unlocks browsing | [ ] |
| 9 | Emergency Exit | Click emergency → Exits focus (once per day) | [ ] |

---

## 🔧 Troubleshooting Common Issues

### Issue: "MongoDB connection failed"
- **Check**: MongoDB Atlas IP whitelist — must allow `0.0.0.0/0`
- **Check**: Username/password in connection string — no special chars that need URL encoding
- **Check**: Database user has "Read and write" permissions

### Issue: "Cannot connect to server" in extension
- **Check**: `config.js` has the correct Render URL (not localhost)
- **Check**: Render service is **not** spinning down (free tier spins down after inactivity)
- **Fix**: Visit the `/api` endpoint in browser to wake Render up

### Issue: Login says "Invalid email or password"
- **Check**: User was registered on the SAME backend instance
- **Check**: MongoDB Atlas has the user's collection
- **Fix**: Register again if necessary

### Issue: "Token expired or invalid"
- **Check**: `JWT_SECRET` is set in Render environment variables
- **Check**: Token hasn't expired (7 day expiry by default)

---

## 📁 File Structure Reference (Deployment View)

```
STUDY-FOCUS/
├── .gitignore                              ✅ Ignores node_modules/, .env
├── study-focus-Backend/                    ← Root Directory for Render
│   ├── server.js                           ← Entry point
│   ├── Procfile                            ← web: node server.js
│   ├── package.json                        ← start script added
│   ├── .env.example                        ← Template (NOT .env — that's ignored)
│   ├── .env                                ← LOCAL ONLY (gitignored)
│   ├── middleware/auth.js
│   ├── models/User.js, Session.js
│   └── routes/auth.js, sessions.js
└── study-focus-extension/                  ← Load unpacked in Chrome
    ├── manifest.json                       ← v3
    ├── config.js                           ← API_URL here, update for production
    ├── background.js                       ← Service worker
    ├── auth.html / auth.js                 ← Login/Register UI
    ├── popup.html / popup.js               ← Popup UI
    ├── analytics.html / analytics.js       ← Dashboard
    └── ...other files
```
