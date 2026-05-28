// routes/teachers.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — TEACHERS ROUTER                          ║
// ║  Handles full CRUD, availability updates, and earnings       ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate, schemas }        = require('../middleware/validate');

/**
 * GET /api/teachers
 * Public endpoint to list all available teachers.
 */
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('teachers').get();
    const teachers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return res.json(teachers);
  } catch (err) {
    console.error('Failed to list teachers:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/teachers/profile
 * Returns the logged-in teacher's profile.
 */
router.get('/profile', verifyToken, requireRole('teacher'), async (req, res) => {
  try {
    const docRef = db.collection('teachers').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    return res.json(doc.data());
  } catch (err) {
    console.error('Failed to get teacher profile:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/teachers/profile
 * Updates teacher bio, specialization, and rate.
 */
router.put('/profile', verifyToken, requireRole('teacher'), validate(schemas.teacherProfile), async (req, res) => {
  try {
    const docRef = db.collection('teachers').doc(req.user.uid);
    const doc    = await docRef.get();

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    if (!doc.exists) {
      // Create profile
      await docRef.set({
        uid: req.user.uid,
        rating: 5.0,
        reviewsCount: 0,
        availability: [],
        earnings: { monthly: 0, total: 0, hoursThisMonth: 0 },
        ...updates
      });
    } else {
      await docRef.update(updates);
    }

    return res.json({ success: true, message: 'Teacher profile updated', data: updates });
  } catch (err) {
    console.error('Failed to update teacher profile:', err);
    return res.status(500).json({ error: 'Server failed to save teacher profile' });
  }
});

/**
 * PUT /api/teachers/availability
 * Replaces teacher's weekly availability slots.
 */
router.put('/availability', verifyToken, requireRole('teacher'), validate(schemas.availability), async (req, res) => {
  try {
    const docRef = db.collection('teachers').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Teacher profile does not exist yet. Create a profile first.' });
    }

    await docRef.update({
      availability: req.body.slots,
      updatedAt: new Date().toISOString(),
    });

    return res.json({ success: true, message: 'Availability slots updated successfully', slots: req.body.slots });
  } catch (err) {
    console.error('Failed to update availability:', err);
    return res.status(500).json({ error: 'Server error updating availability' });
  }
});

/**
 * GET /api/teachers/earnings
 * Retrieves earnings stats for teachers.
 */
router.get('/earnings', verifyToken, requireRole('teacher'), async (req, res) => {
  try {
    const doc = await db.collection('teachers').doc(req.user.uid).get();
    if (!doc.exists) return res.status(404).json({ error: 'Teacher profile not found' });

    const data = doc.data();
    return res.json(data.earnings || { monthly: 0, total: 0, hoursThisMonth: 0 });
  } catch (err) {
    console.error('Failed to get earnings:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
