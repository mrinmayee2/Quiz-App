# ⚡ QuizCloud — Scalable Real-Time Cloud Assessment Platform

> A full-stack, cloud-native quiz application built with React + Firebase.  
> Built for Cloud Computing course project — demonstrates real-time data, serverless architecture, authentication, and scalable NoSQL database design.

---

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────┐
│                   CLIENT (React SPA)                  │
│  Pages: Landing, Dashboard, Quiz, Results, Leaderboard│
│         Admin Panel, Analytics, Profile               │
└────────────────────┬─────────────────────────────────┘
                     │ Firebase SDK (direct connection)
          ┌──────────▼──────────────────────┐
          │         FIREBASE CLOUD           │
          │                                  │
          │  ┌────────────────────────────┐  │
          │  │  Firebase Authentication   │  │
          │  │  • Email/Password          │  │
          │  │  • Google OAuth 2.0        │  │
          │  │  • JWT token management    │  │
          │  └────────────────────────────┘  │
          │                                  │
          │  ┌────────────────────────────┐  │
          │  │  Cloud Firestore (NoSQL)   │  │
          │  │  • users collection        │  │
          │  │  • quizzes collection      │  │
          │  │  • results collection      │  │
          │  │  • Real-time listeners     │  │
          │  └────────────────────────────┘  │
          │                                  │
          │  ┌────────────────────────────┐  │
          │  │  Firebase Hosting          │  │
          │  │  • Global CDN              │  │
          │  │  • HTTPS auto-provisioned  │  │
          │  │  • SPA routing support     │  │
          │  └────────────────────────────┘  │
          └──────────────────────────────────┘
```

---

## 🗄️ Firestore Database Schema

```
users/
  {userId}/
    name: string
    email: string
    role: "student" | "admin"
    totalScore: number
    quizzesTaken: number
    createdAt: timestamp

quizzes/
  {quizId}/
    title: string
    description: string
    timeLimit: number (minutes)
    difficulty: "easy" | "medium" | "hard"
    negativeMarking: boolean
    penalty: number
    pointsPerQuestion: number
    attemptCount: number
    createdAt: timestamp
    createdBy: userId
    questions: [
      {
        text: string
        options: string[4]
        correctIndex: number (0-3)
        explanation: string (optional)
      }
    ]

results/
  {resultId}/
    userId: string
    quizId: string
    quizTitle: string
    score: number
    correct: number
    total: number
    percentage: number
    answers: number[] (indices chosen)
    timeTaken: number (seconds)
    timestamp: timestamp
```

---

## 🚀 Setup Guide (Step by Step)

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Add project"** → name it `quiz-cloud`
3. Enable Google Analytics (optional)

### Step 2: Enable Firebase Services

In your Firebase project:

**Authentication:**
- Sidebar → Build → Authentication → Get Started
- Sign-in method → Enable **Email/Password**
- Sign-in method → Enable **Google**

**Firestore Database:**
- Sidebar → Build → Firestore Database → Create database
- Choose **Production mode** (we'll set rules)
- Select a region close to you

**Hosting:**
- Sidebar → Build → Hosting → Get Started

### Step 3: Get Config Keys

- Firebase Console → Project Settings (gear icon) → Your apps
- Click **"</>"** (Web) → Register app as `quiz-cloud-web`
- Copy the `firebaseConfig` object

### Step 4: Setup the Project

```bash
# Clone / download this project
cd quiz-app

# Install dependencies
npm install

# Copy env template
cp .env.example .env

# Edit .env with your Firebase config values
nano .env   # or open in VS Code
```

### Step 5: Update Firebase Config

**Option A** (recommended): Use environment variables in `.env`:
```
REACT_APP_FIREBASE_API_KEY=AIzaSy...
REACT_APP_FIREBASE_PROJECT_ID=quiz-cloud-abc
# etc.
```

Then update `src/firebase/config.js`:
```js
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};
```

**Option B**: Directly paste values into `src/firebase/config.js`

### Step 6: Deploy Firestore Rules & Indexes

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (select your project)
firebase use --add

# Deploy security rules and indexes
firebase deploy --only firestore
```

### Step 7: Run Locally

```bash
npm start
# Opens http://localhost:3000
```

### Step 8: Create First Admin

1. Sign up normally via the app
2. In Firebase Console → Firestore → `users` collection
3. Find your user document
4. Change `role` from `"student"` to `"admin"`
5. Refresh the app — Admin panel will appear in navbar

### Step 9: Deploy to Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

Your app is now live at: `https://YOUR_PROJECT_ID.web.app` 🎉

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Authentication | Email/Password + Google Sign-In via Firebase Auth |
| ⏱️ Timed Quizzes | Configurable countdown, auto-submit on timeout |
| ✅ Instant Scoring | Results calculated client-side, saved to Firestore |
| ➖ Negative Marking | Optional penalty for wrong answers |
| 🏆 Live Leaderboard | Real-time ranking via Firestore `onSnapshot` listener |
| 👑 Admin Panel | Create/edit/delete quizzes, manage users |
| 📊 Analytics | Charts for attempts, score distribution, trends |
| 🤖 AI Generator | OpenAI-powered auto question generation |
| ☁️ Cloud Hosting | Deployed globally via Firebase Hosting CDN |
| 🛡️ Security Rules | Firestore rules restrict data access by role |

---

## 🤖 AI Question Generator Setup (Optional)

1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add to `.env`: `REACT_APP_OPENAI_KEY=sk-...`
3. In Admin Panel → Create Quiz → use the **✨ Generate** button
4. Enter topic (e.g. "Firebase Cloud Firestore") → click Generate
5. Questions auto-populate into your quiz form

---

## 📁 Project Structure

```
quiz-app/
├── public/
│   └── index.html
├── src/
│   ├── firebase/
│   │   ├── config.js          # Firebase initialization
│   │   └── firestore.js       # All DB operations
│   ├── context/
│   │   └── AuthContext.js     # Global auth state
│   ├── components/
│   │   ├── Navbar.js
│   │   └── AIQuestionGenerator.js
│   ├── pages/
│   │   ├── LandingPage.js
│   │   ├── LoginPage.js
│   │   ├── SignupPage.js
│   │   ├── Dashboard.js
│   │   ├── QuizPage.js        # Core quiz engine
│   │   ├── ResultPage.js
│   │   ├── LeaderboardPage.js
│   │   ├── AdminPage.js
│   │   ├── AnalyticsPage.js
│   │   └── ProfilePage.js
│   ├── App.js                 # Router + protected routes
│   ├── App.css                # Global styles
│   └── index.js
├── firestore.rules            # Security rules
├── firestore.indexes.json     # Composite indexes
├── firebase.json              # Hosting config
├── .env.example               # Config template
└── package.json
```

---

## 🎓 Cloud Computing Concepts Demonstrated

| Concept | Implementation |
|---------|---------------|
| **Serverless Architecture** | Firebase = no backend servers to manage |
| **NoSQL Scalability** | Firestore flexible schema scales horizontally |
| **Real-time Data Sync** | `onSnapshot` pushes leaderboard updates instantly |
| **Cloud Authentication** | Firebase Auth handles JWT, sessions, OAuth |
| **Global CDN** | Firebase Hosting serves from edge nodes worldwide |
| **Role-Based Access** | Firestore security rules enforce admin/student permissions |
| **Managed Infrastructure** | Google manages availability, backups, scaling |

---

## 🔧 Tech Stack

- **Frontend**: React 18, React Router v6
- **Styling**: Pure CSS with CSS variables (dark theme)
- **Charts**: Recharts
- **Icons**: React Icons
- **Backend**: Firebase (Serverless)
- **Database**: Cloud Firestore (NoSQL)
- **Auth**: Firebase Authentication
- **Hosting**: Firebase Hosting
- **AI**: OpenAI GPT-3.5 (optional)
