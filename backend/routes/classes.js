// routes/classes.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — CLASSES ROUTER                           ║
// ║  Class bookings, status updates, and notes                  ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate, schemas }        = require('../middleware/validate');
const { v4: uuidv4 }               = require('uuid');

/**
 * GET /api/classes
 * Lists scheduled classes matching authenticated student or teacher.
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    let query = db.collection('classes');

    // Security constraints mirrored from Firestore Rules
    if (req.user.role === 'student') {
      query = query.where('studentId', '==', req.user.uid);
    } else if (req.user.role === 'teacher') {
      query = query.where('teacherId', '==', req.user.uid);
    }

    const snapshot = await query.get();
    const classes  = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Client-side in-memory sort to avoid requiring indexes
    classes.sort((a, b) => new Date(a.time) - new Date(b.time));

    return res.json(classes);
  } catch (err) {
    console.error('Failed to query classes:', err);
    return res.status(500).json({ error: 'Server failed to list classes' });
  }
});

/**
 * POST /api/classes/book
 * Studentbooks a new class slot with a teacher.
 */
router.post('/book', verifyToken, requireRole('student'), validate(schemas.bookClass), async (req, res) => {
  try {
    const classId  = uuidv4();
    const userDoc  = await db.collection('users').doc(req.user.uid).get();
    const userData = userDoc.exists ? userDoc.data() : {};

    const newClass = {
      id: classId,
      studentId: req.user.uid,
      studentName: userData.displayName || 'Anonymous Student',
      studentPhoto: userData.photoURL || '',
      teacherId: req.body.teacherId,
      teacherName: req.body.teacherName,
      title: req.body.title,
      time: req.body.time,
      ampm: req.body.ampm,
      status: 'scheduled',
      statusText: req.body.statusText || 'Scheduled successfully',
      teacherNotes: '',
      createdAt: new Date().toISOString(),
    };

    await db.collection('classes').doc(classId).set(newClass);

    // Increment classesBooked metric in Student record
    const studentRef = db.collection('students').doc(req.user.uid);
    const studentDoc = await studentRef.get();
    if (studentDoc.exists) {
      const metrics = studentDoc.data().metrics || {};
      await studentRef.update({
        'metrics.classesBooked': (metrics.classesBooked || 0) + 1,
      });
    }

    return res.status(201).json({ success: true, message: 'Class booked successfully', class: newClass });
  } catch (err) {
    console.error('Failed to book class:', err);
    return res.status(500).json({ error: 'Server failure during class booking' });
  }
});

/**
 * PATCH /api/classes/:id
 * Update class status or teacher notes. Accessible to teacher/student appropriately.
 */
router.patch('/:id', verifyToken, validate(schemas.classStatus), async (req, res) => {
  const { id } = req.params;

  try {
    const classRef = db.collection('classes').doc(id);
    const classDoc = await classRef.get();

    if (!classDoc.exists) {
      return res.status(404).json({ error: 'Class not found' });
    }

    const classData = classDoc.data();

    // Verify ownership
    if (req.user.role === 'student' && classData.studentId !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (req.user.role === 'teacher' && classData.teacherId !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    await classRef.update(updates);

    // If completed by teacher, update teacher stats
    if (updates.status === 'completed' && req.user.role === 'teacher') {
      const teacherRef = db.collection('teachers').doc(req.user.uid);
      const teacherDoc = await teacherRef.get();
      if (teacherDoc.exists) {
        const earnings = teacherDoc.data().earnings || { monthly: 0, total: 0, hoursThisMonth: 0 };
        const ratePerHour = parseInt(teacherDoc.data().rate) || 25; // default rate
        await teacherRef.update({
          'earnings.monthly': (earnings.monthly || 0) + ratePerHour,
          'earnings.total': (earnings.total || 0) + ratePerHour,
          'earnings.hoursThisMonth': (earnings.hoursThisMonth || 0) + 1,
        });
      }

      // Also increment hoursLearned in Student record
      const studentRef = db.collection('students').doc(classData.studentId);
      const studentDoc = await studentRef.get();
      if (studentDoc.exists) {
        const metrics = studentDoc.data().metrics || {};
        await studentRef.update({
          'metrics.hoursLearned': (metrics.hoursLearned || 0) + 1,
        });
      }
    }

    return res.json({ success: true, message: 'Class details updated', data: updates });
  } catch (err) {
    console.error('Failed to update class:', err);
    return res.status(500).json({ error: 'Server failed to update class details' });
  }
});

module.exports = router;
