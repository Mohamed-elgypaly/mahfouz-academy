// routes/reviews.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — REVIEWS ROUTER                           ║
// ║  Handles review submission and average rating calculations  ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate, schemas }        = require('../middleware/validate');
const { v4: uuidv4 }               = require('uuid');

/**
 * GET /api/reviews/:teacherId
 * Public endpoint to fetch all reviews for a specific teacher.
 */
router.get('/:teacherId', async (req, res) => {
  const { teacherId } = req.params;

  try {
    const snapshot = await db.collection('reviews')
      .where('teacherId', '==', teacherId)
      .get();

    const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // client-side sort desc by date
    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json(reviews);
  } catch (err) {
    console.error('Failed to get reviews:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/reviews
 * Student leaves a rating/review for a teacher after a scheduled class.
 * Computes teacher's dynamic new rating immediately.
 */
router.post('/', verifyToken, requireRole('student'), validate(schemas.review), async (req, res) => {
  const { teacherId, classId, rating, comment } = req.body;

  try {
    // 1. Verify class was scheduled for this student and exists
    const classDoc = await db.collection('classes').doc(classId).get();
    if (!classDoc.exists) {
      return res.status(404).json({ error: 'Associated class slot not found' });
    }

    const classData = classDoc.data();
    if (classData.studentId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized to review this class' });
    }

    // 2. Fetch student's profile for display
    const userDoc  = await db.collection('users').doc(req.user.uid).get();
    const userData = userDoc.exists ? userDoc.data() : {};

    const reviewId = uuidv4();
    const newReview = {
      id: reviewId,
      teacherId,
      classId,
      studentId: req.user.uid,
      studentName: userData.displayName || 'Anonymous Student',
      studentPhoto: userData.photoURL || '',
      rating: parseFloat(rating),
      comment: comment || '',
      createdAt: new Date().toISOString(),
    };

    // 3. Write review
    await db.collection('reviews').doc(reviewId).set(newReview);

    // 4. Update teacher average rating
    const teacherRef = db.collection('teachers').doc(teacherId);
    const teacherDoc = await teacherRef.get();

    if (teacherDoc.exists) {
      const teacherData = teacherDoc.data();

      // Query all reviews for this teacher to compute fresh rating
      const reviewsSnapshot = await db.collection('reviews')
        .where('teacherId', '==', teacherId)
        .get();

      const allReviews = reviewsSnapshot.docs.map(doc => doc.data().rating);
      const reviewsCount = allReviews.length;
      const avgRating = parseFloat(
        (allReviews.reduce((sum, r) => sum + r, 0) / reviewsCount).toFixed(1)
      );

      await teacherRef.update({
        rating: avgRating,
        reviewsCount,
      });

      console.log(`⭐ Teacher ${teacherId} ratings updated: avg=${avgRating}, total=${reviewsCount}`);
    }

    return res.status(201).json({ success: true, message: 'Review posted successfully', review: newReview });
  } catch (err) {
    console.error('Failed to post review:', err);
    return res.status(500).json({ error: 'Server failed to save review' });
  }
});

module.exports = router;
