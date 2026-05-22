// src/config/firebase.js
// ╔════════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — FIREBASE CONFIGURATION                    ║
// ║  Hybrid mode: tries Firebase, falls back to LocalStorage     ║
// ╚════════════════════════════════════════════════════════════════╝

const firebaseConfig = {
  apiKey: "AIzaSyA4SLg6aSIZQYSYgNvjUQDuTzzzCi4NUOE",
  authDomain: "planning-with-ai-1ae46.firebaseapp.com",
  projectId: "planning-with-ai-1ae46",
  storageBucket: "planning-with-ai-1ae46.firebasestorage.app",
  messagingSenderId: "207708819179",
  appId: "1:207708819179:web:8e91e76089d2953ce738ae"
};

window.db = null;
window.auth = null;
window.firebaseActive = false;

// ── SANDBOX MODE OVERRIDE ─────────────────────────────────────────
// Set to true to force LocalStorage mode even if Firebase is available.
// This is needed when Firebase security rules don't allow sandbox users.
const FORCE_SANDBOX_MODE = false;

if (FORCE_SANDBOX_MODE) {
  console.log("🔵 Mahfouz Academy: Running in LocalStorage Sandbox Mode.");
  console.log("   All data is stored locally. No Firebase connection active.");
  window.firebaseActive = false;
} else {
  // Try live Firebase connection
  try {
    if (typeof window.firebase !== 'undefined') {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
      }
      window.db = window.firebase.firestore();
      window.auth = window.firebase.auth();
      window.firebaseActive = true;
      console.log("🟢 Firebase initialized successfully! Connected to Firestore database.");
    } else {
      console.warn("⚠️ Firebase scripts not loaded. Sandbox mode active.");
      window.firebaseActive = false;
    }
  } catch (error) {
    console.error("🔴 Firebase initialization error:", error.message);
    console.log("ℹ️  Falling back to LocalStorage Sandbox mode.");
    window.firebaseActive = false;
  }
}
