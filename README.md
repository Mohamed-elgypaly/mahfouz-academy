# Mahfouz Academy - Corporate Frontend Workspace

Welcome to the **Mahfouz Academy** enterprise portal project. This workspace has been engineered for maximum modularity, ease of scalability, and seamless collaborative development among multiple programming teams.

---

## 1. Project Directory Layout

```
mahfouz-academy/
├── package.json               # Node package configs and dependencies
├── vite.config.js             # Vite compilation and developer sever options
├── README.md                  # Developer guidelines and architecture
├── mahfouz_academy_landing.html
├── mahfouz_student_dashboard.html
├── src/                       # Source Directory (ES Modules)
│   ├── app.js                 # Global application entry bootstrapper
│   ├── config/                # Central configurations
│   │   ├── firebase.js        # SDK credentials and connection validation
│   │   └── i18n.js            # Unified i18n Translation & RTL Engine
│   ├── services/              # API & Data Access Layers
│   │   ├── auth.js            # Google Identity Provider & Sandbox Fallback
│   │   └── db.js              # Real-time Firestore synchronizer
│   ├── utils/                 # General-purpose utility helpers
│   │   └── helpers.js         # Text, date formats & custom dispatchers
│   ├── components/            # Isolated UI Components
│   │   ├── Sidebar.js         # Reactive sidebar panel
│   │   ├── Header.js          # Top header user statistics and profile info
│   │   ├── Calendar.js        # Schedules and class booking panel
│   │   ├── Messages.js        # Chats feeds & direct communications
│   │   └── Classroom.js       # Immersive interactive classroom overlays
│   └── styles/                # Structured CSS stylesheets
│       ├── variables.css      # Design system color and font tokens
│       ├── base.css           # Global shell and typography overrides
│       └── components/        # Isolated component stylesheets
```

---

## 2. Dynamic Google Authentication Flow

We utilize **Firebase Authentication** with a dual-mode dynamic wrapper:

1. **Production Mode (Firebase Live)**: Connects to the cloud Identity Provider and leverages Google Accounts for instant authentication.
2. **Sandbox Fallback Mode**: If Firestore credentials are empty, the login triggers an interactive mock portal that captures details, allowing local offline execution without any cloud friction.

```mermaid
sequenceDiagram
    User->>Login Button: Clicks "Sign in with Google"
    Login Button->>Auth Service: handleGoogleSignIn()
    alt Firebase Credentials Present
        Auth Service->>Firebase Auth: signInWithPopup(provider)
        Firebase Auth-->>Auth Service: Returns real Google User Profile
    else Sandbox Mode Fallback
        Auth Service->>Browser UI: Open Custom Dialog Prompt
        User->>Browser UI: Enters Display Name
        Browser UI-->>Auth Service: Dynamic Mock Profile Generator
    end
    Auth Service->>Local Storage: Saves session token & credentials
    Auth Service->>Dashboard: Dynamic redirect with personalized dashboard stats
```

---

## 3. Quick Start Guide for Developers

Ensure you have [Node.js](https://nodejs.org) (v18+) installed.

### 1. Install Workspace Dependencies
```bash
npm install
```

### 2. Launch Local Dev Server
```bash
npm run dev
```
Vite will serve the modules natively and refresh automatically upon script modifications.

### 3. Production Build Compilation
```bash
npm run build
```
This compiles, minifies, and optimises the ES Modules for production.
