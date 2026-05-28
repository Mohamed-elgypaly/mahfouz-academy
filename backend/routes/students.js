// routes/students.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — STUDENTS ROUTER                          ║
// ║  Handles progress metrics, memorization tracking, surahs     ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');

/**
 * GET /api/students/progress
 * Retrieves the currently logged in student's progress and memorized surahs.
 */
router.get('/progress', verifyToken, requireRole('student'), async (req, res) => {
  try {
    const docRef = db.collection('students').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      // Default fallback empty metrics
      const fallback = {
        uid: req.user.uid,
        metrics: {
          hoursLearned: 0,
          surahsMemorized: 0,
          attendanceRate: 100,
          classesBooked: 0
        },
        surahs: [],
      };
      await docRef.set(fallback);
      return res.json(fallback);
    }

    return res.json(doc.data());
  } catch (err) {
    console.error('Failed to get progress:', err);
    return res.status(500).json({ error: 'Server error fetching progress' });
  }
});

/**
 * PUT /api/students/surahs/:id/memorized
 * Toggles the memorization status of a specific surah.
 */
router.put('/surahs/:id/memorized', verifyToken, requireRole('student'), async (req, res) => {
  const surahId = parseInt(req.params.id);
  const { memorized } = req.body;

  if (typeof memorized !== 'boolean') {
    return res.status(400).json({ error: 'Field "memorized" must be a boolean' });
  }

  try {
    const docRef = db.collection('students').doc(req.user.uid);
    const doc    = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Student progress record not found' });
    }

    const data   = doc.data();
    let surahs   = data.surahs || [];
    const index  = surahs.findIndex(s => s.id === surahId);

    if (index !== -1) {
      surahs[index].memorized = memorized;
    } else {
      // Add default surah profile
      surahs.push({
        id: surahId,
        name: req.body.name || `Surah ${surahId}`,
        verses: req.body.verses || 7,
        memorized: memorized,
        progress: memorized ? 100 : 0
      });
    }

    // Recalculate metrics
    const memorizedCount = surahs.filter(s => s.memorized).length;
    const metrics = {
      ...data.metrics,
      surahsMemorized: memorizedCount,
    };

    await docRef.update({ surahs, metrics, updatedAt: new Date().toISOString() });

    return res.json({ success: true, surahs, metrics });
  } catch (err) {
    console.error('Failed to update surah status:', err);
    return res.status(500).json({ error: 'Server failed to update surah status' });
  }
});

module.exports = router;
