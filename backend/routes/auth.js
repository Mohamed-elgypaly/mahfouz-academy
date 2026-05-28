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

/**
 * POST /api/auth/register-role
 * Assigns a role (student/teacher/admin) via custom claims.
 * Must be signed in. Used immediately after user registers in SPA.
 */
router.post('/register-role', verifyToken, async (req, res) => {
  const { uid }  = req.user;
  const { role } = req.body;

  if (!role || !['student', 'teacher', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid or missing role' });
  }

  try {
    // 1. Set the role custom claim on the user account in Firebase Auth
    await auth.setCustomUserClaims(uid, { role });
    console.log(`🔑 Custom claims set: role="${role}" for user ${uid}`);

    // 2. Build profile matching that role in Firestore
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      await userRef.set({
        uid,
        email: req.user.email,
        role,
        displayName: req.body.displayName || req.user.email.split('@')[0],
        photoURL: req.body.photoURL || '',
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
