// routes/auth.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — AUTH ROUTER                              ║
// ║  Sets custom claims (roles) via the Firebase Admin SDK      ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { auth, db } = require('../config/firebase');
const { verifyToken } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

const SELF_ASSIGNABLE_ROLES = ['student', 'teacher'];

/**
 * POST /api/auth/register-role
 * Assigns an initial self-service role (student/teacher) via custom claims.
 * Admin role self-assignment and post-onboarding role overwrites are strictly blocked.
 */
router.post('/register-role', verifyToken, async (req, res) => {
  const { uid }  = req.user;
  const { role } = req.body;

  if (role === 'admin') {
    return res.status(403).json({ error: 'Forbidden — admin role cannot be self-assigned' });
  }

  if (!role || !SELF_ASSIGNABLE_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Invalid or missing role (allowed: student, teacher)' });
  }

  try {
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (userDoc.exists && userDoc.data()?.role && req.user.role !== 'admin') {
      return res.status(409).json({ error: 'Role is already assigned and cannot be self-modified' });
    }

    // 1. Set the role custom claim on the user account in Firebase Auth
    await auth.setCustomUserClaims(uid, { role });
    console.log(`🔑 Custom claims set: role="${role}" for user ${uid}`);

    // 2. Build profile matching that role in Firestore
    if (!userDoc.exists) {
      const rawDisplayName = typeof req.body.displayName === 'string' ? req.body.displayName.trim().slice(0, 80) : '';
      const rawPhotoURL = typeof req.body.photoURL === 'string' ? req.body.photoURL.trim() : '';
      const safePhotoURL = /^https?:\/\//i.test(rawPhotoURL) ? rawPhotoURL : '';

      await userRef.set({
        uid,
        email: req.user.email,
        role,
        displayName: rawDisplayName || (req.user.email ? req.user.email.split('@')[0] : 'User'),
        photoURL: safePhotoURL,
        createdAt: new Date().toISOString(),
        status: 'active',
      });
      console.log(`📁 Firestore user profile created for ${uid}`);
    } else {
      await userRef.update({ role });
    }

    return res.json({ success: true, role, message: 'Custom claims and profile updated successfully' });
  } catch (err) {
    console.error('Failed to set register-role custom claim:', err);
    return res.status(500).json({ error: 'Server failed to set role' });
  }
});

/**
 * GET /api/auth/me
 * Retrieves full user details (claims + profile).
 */
router.get('/me', verifyToken, async (req, res) => {
  try {
    const userRecord = await auth.getUser(req.user.uid);
    const profileRef = db.collection('users').doc(req.user.uid);
    const profileDoc = await profileRef.get();

    return res.json({
      uid: userRecord.uid,
      email: userRecord.email,
      role: userRecord.customClaims?.role || 'student',
      profile: profileDoc.exists ? profileDoc.data() : null,
    });
  } catch (err) {
    console.error('Me endpoint error:', err);
    return res.status(500).json({ error: 'Failed to fetch identity' });
  }
});

module.exports = router;
