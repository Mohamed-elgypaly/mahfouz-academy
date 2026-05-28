// routes/users.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — USERS ROUTER                             ║
// ║  Role profile CRUD with permission validation                ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate, schemas }        = require('../middleware/validate');

/**
 * GET /api/users/profile
 * Returns the currently authenticated user's profile.
 */
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const docRef = db.collection('users').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'User profile not found in Firestore' });
    }

    return res.json(doc.data());
  } catch (err) {
    console.error('Failed to get profile:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/users/profile
 * Updates the user's profile fields.
 */
router.put('/profile', verifyToken, validate(schemas.userProfile), async (req, res) => {
  try {
    const docRef = db.collection('users').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    await docRef.update(updates);
    return res.json({ success: true, message: 'Profile updated', data: updates });
  } catch (err) {
    console.error('Profile update failed:', err);
    return res.status(500).json({ error: 'Server failed to update profile' });
  }
});

/**
 * GET /api/users (Admin-only)
 * Lists all users.
 */
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const snapshot = await db.collection('users').get();
    const users    = snapshot.docs.map(doc => doc.data());
    return res.json(users);
  } catch (err) {
    console.error('Failed to list users:', err);
    return res.status(500).json({ error: 'Failed to list users' });
  }
});

module.exports = router;
