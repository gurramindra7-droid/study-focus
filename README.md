# 🎯 Study Focus

> **Stay focused. Block distractions. Track your progress.**

**Study Focus** is a Chrome Extension designed to help students maintain focused study sessions by blocking distracting websites, providing a Pomodoro-style focus timer, and tracking study-session analytics.

The project combines a **Chrome Extension (Manifest V3)** with a **Node.js/Express REST API** and **MongoDB Atlas** backend for authentication, session persistence, and analytics.

---

## ✨ Features

### ⏱️ Focus Timer

* 25-minute focused study sessions
* Start, stop, and exit controls
* Background timer powered by the Chrome Extension service worker
* Session completion tracking

### 🚫 Website Blocking

* Block distracting websites during focus sessions
* Automatically redirect blocked pages to a dedicated blocked screen
* Configurable website block list
* Content script monitors pages for focus enforcement

### 🔐 User Authentication

* User registration and login
* Password hashing using **bcrypt**
* JWT-based authentication
* Protected session and analytics APIs

### 📊 Study Analytics

* Track completed study sessions
* View total study duration
* Analyze daily and weekly study activity
* Persist study-session data in MongoDB

### 🔓 Focus Session Unlock

* Session completion unlock mechanism
* OTP-based unlock flow
* Emergency unlock functionality

### ☁️ Cloud Data Synchronization

* Study sessions are synchronized with the backend
* User data is stored securely in MongoDB Atlas
* REST API communication between the extension and backend

---

## 🏗️ Architecture

```text
                    ┌───────────────────────────┐
                    │       USER BROWSER        │
                    │                           │
                    │     Chrome Extension      │
                    │       Manifest V3          │
                    │                           │
                    │  ┌───────┐  ┌──────────┐  │
                    │  │Popup  │  │  Auth    │  │
                    │  └───────┘  └──────────┘  │
                    │                           │
                    │  ┌─────────┐ ┌─────────┐  │
                    │  │Analytics│ │Options  │  │
                    │  └─────────┘ └─────────┘  │
                    │                           │
                    │  ┌─────────────────────┐  │
                    │  │ Background Service   │  │
                    │  │ Worker               │  │
                    │  └─────────────────────┘  │
                    └─────────────┬─────────────┘
                                  │
                             HTTPS / REST
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │     Node.js + Express     │
                    │                           │
                    │       REST API            │
                    │                           │
                    │  Authentication           │
                    │  Session Management       │
                    │  Analytics                │
                    └─────────────┬─────────────┘
                                  │
                              Mongoose
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │       MongoDB Atlas       │
                    │                           │
                    │  users                    │
                    │  sessions                 │
                    └───────────────────────────┘
```

The repository's architecture documentation describes the extension, Express backend, Render deployment, and MongoDB Atlas data layer.

---

## 🧩 Chrome Extension Components

The extension is built using **Chrome Extension Manifest V3**.

```text
study-focus-extension/
│
├── popup
│   └── Study session controls
│
├── auth
│   └── Login / Registration
│
├── analytics
│   └── Study statistics
│
├── background
│   └── Timer + website blocking
│
├── options
│   └── Block-list management
│
├── blocked
│   └── Blocked website screen
│
├── content script
│   └── Focus enforcement
│
└── config
    └── Backend API configuration
```

---

## 🔄 How It Works

### 1. Start a Study Session

```text
User
 ↓
Start Focus
 ↓
Background Service Worker
 ↓
25-minute timer
 ↓
Distraction blocking enabled
```

### 2. Visit a Blocked Website

```text
User opens website
        ↓
Chrome content/background scripts
        ↓
Website detected as blocked
        ↓
Blocked page displayed
```

### 3. Complete a Session

```text
25-minute timer
       ↓
Session completed
       ↓
Unlock / OTP flow
       ↓
Session data saved
       ↓
Backend API
       ↓
MongoDB Atlas
```

### 4. View Analytics

```text
Analytics Dashboard
       ↓
GET /api/session
       ↓
JWT Authentication
       ↓
Express Backend
       ↓
MongoDB
       ↓
Study statistics
```

---

## 🔐 Authentication

Study Focus uses **JWT authentication** to protect user-specific study data.

### Registration

```http
POST /api/auth/register
```

Creates a new user account with a bcrypt-hashed password.

### Login

```http
POST /api/auth/login
```

Authenticates the user and returns a JWT token.

### Protected Session APIs

```http
GET /api/session
POST /api/session
```

These endpoints require a valid JWT token.

---

## 🔌 API Endpoints

| Method | Endpoint             | Purpose                 |
| ------ | -------------------- | ----------------------- |
| GET    | `/api`               | Backend health check    |
| POST   | `/api/auth/register` | Register a user         |
| POST   | `/api/auth/login`    | Authenticate a user     |
| GET    | `/api/session`       | Retrieve study sessions |
| POST   | `/api/session`       | Save a study session    |

The current architecture documentation lists these REST endpoints and identifies `/api/session` as JWT-protected.

---

## 🗄️ Database

Study Focus uses **MongoDB Atlas**.

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,
  createdAt: Date
}
```

Passwords are stored as **bcrypt hashes**, not plain text.

### Sessions Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  date: String,
  duration: Number,
  timestamp: Number
}
```

---

## 🛠️ Tech Stack

### Frontend / Extension

* JavaScript
* HTML
* CSS
* Chrome Extensions
* Manifest V3
* Chrome Service Workers

### Backend

* Node.js
* Express 5
* REST API
* Mongoose
* JWT
* bcrypt
* CORS

### Database

* MongoDB
* MongoDB Atlas

### Deployment

* Render
* MongoDB Atlas

The repository currently reports JavaScript and HTML as its primary tracked languages.

---

## 📁 Project Structure

```text
study-focus/
│
├── study-focus-extension/
│   └── Chrome Extension
│
├── study-focus-Backend/
│   └── Node.js / Express Backend
│
├── ARCHITECTURE.md
├── DEPLOYMENT_CHECKLIST.md
└── .gitignore
```

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/gurramindra7-droid/study-focus.git
```

```bash
cd study-focus
```

---

# 🧩 Setup Chrome Extension

Navigate to the extension directory:

```bash
cd study-focus-extension
```

Open Chrome:

```text
chrome://extensions/
```

Then:

1. Enable **Developer mode**
2. Click **Load unpacked**
3. Select the `study-focus-extension` folder
4. Pin **Study Focus** to the Chrome toolbar
5. Open the extension and create/login to your account

---

# ⚙️ Backend Setup

Navigate to the backend:

```bash
cd study-focus-Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=10000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

---

## 🌐 Production Backend

The project currently documents the production backend as:

```text
https://study-focus-api.onrender.com
```

Health check:

```text
https://study-focus-api.onrender.com/api
```

The repository's architecture documentation identifies this Render service as the production API.

---

## 🔒 Environment Variables

Never commit secrets to GitHub.

Required environment variables:

```env
PORT=10000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add `.env` to `.gitignore`:

```text
.env
node_modules/
```

---

## 📈 Future Improvements

Possible future improvements include:

* 📅 Advanced study scheduling
* 📊 More detailed productivity analytics
* 🏆 Study streaks and achievements
* 🎯 Daily study goals
* 🔔 Focus-session notifications
* 🌐 Cross-device synchronization
* 🎨 Custom focus themes
* 📱 Companion mobile application
* 🤖 AI-powered study recommendations

---

## 🎯 Project Goal

The goal of Study Focus is to combine **browser-level distraction control** with **measurable study tracking**.

Instead of simply using a timer, the system creates a complete focus workflow:

```text
Plan
 ↓
Start Focus Session
 ↓
Block Distractions
 ↓
Complete 25-Minute Session
 ↓
Record Study Time
 ↓
Analyze Progress
 ↓
Improve Study Habits
```

---

## 👨‍💻 Author

**Gurram Indrasena Yadav**

B.Tech — Bioscience and Engineering
NIT Calicut

GitHub:
https://github.com/gurramindra7-droid

---

## 📄 License

This project is intended for educational and personal portfolio purposes.
