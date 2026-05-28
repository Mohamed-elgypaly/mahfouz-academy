// config/firebase.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — FIREBASE ADMIN SDK INITIALIZER           ║
// ║  Supports service account key file OR env-var credentials   ║
// ╚══════════════════════════════════════════════════════════════╝

const admin = require('firebase-admin');
const path  = require('path');
const fs    = require('fs');

let db, auth, storage;

function initFirebase() {
  if (admin.apps.length) {
    db      = admin.firestore();
    auth    = admin.auth();
    return { db, auth };
  }

  let credential;

  // ── Option A: load service account key JSON file ─────────────
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (keyPath) {
    const resolved = path.resolve(keyPath);
    if (fs.existsSync(resolved)) {
      const serviceAccount = require(resolved);
      credential = admin.credential.cert(serviceAccount);
      console.log('🔥 Firebase Admin: loaded from service account key file');
    }
  }

  // ── Option B: individual env vars (CI/CD / cloud deploys) ────
  if (!credential && process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    credential = admin.credential.cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:  (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    });
    console.log('🔥 Firebase Admin: loaded from environment variables');
  }

  // ── Fallback: Application Default Credentials (GCP hosted / Local active user environment) ───
  if (!credential) {
    try {
      credential = admin.credential.applicationDefault();
      console.log('🔥 Firebase Admin: using Application Default Credentials');
    } catch (e) {
      console.warn('⚠️ Application Default Credentials not available:', e.message);
      // Let's initialize with project ID only (useful in some environments or local emulation)
      admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID || 'planning-with-ai-1ae46',
      });
      db   = admin.firestore();
      auth = admin.auth();
      db.settings({ ignoreUndefinedProperties: true });
      console.log(`✅ Firebase Admin SDK initialised with project ID only — project: ${process.env.FIREBASE_PROJECT_ID || 'planning-with-ai-1ae46'}`);
      return { db, auth };
    }
  }

  admin.initializeApp({
    credential,
    projectId: process.env.FIREBASE_PROJECT_ID || 'planning-with-ai-1ae46',
  });

  db   = admin.firestore();
  auth = admin.auth();

  // Firestore settings
  db.settings({ ignoreUndefinedProperties: true });

  console.log(`✅ Firebase Admin SDK initialised — project: ${process.env.FIREBASE_PROJECT_ID || 'planning-with-ai-1ae46'}`);
  return { db, auth };
}

initFirebase();

module.exports = { admin, db, auth };
