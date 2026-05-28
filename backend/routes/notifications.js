// routes/notifications.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — NOTIFICATIONS ROUTER                     ║
// ║  Lists, updates, and dismisses system notifications          ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken } = require('../middleware/auth');

/**
 * GET /api/notifications
 * Retrieves active notifications for logged-in user.
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('notifications')
      .where('userId', '==', req.user.uid)
      .get();

    const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Sort descending by creation date
    notifs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json(notifs);
  } catch (err) {
    console.error('Failed to list notifications:', err);
    return res.status(500).json({ error: 'Server error listing notifications' });
  }
});

/**
 * PATCH /api/notifications/:id/read
 * Marks a notification as read.
 */
router.patch('/:id/read', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const ref = db.collection('notifications').doc(id);
    const doc = await ref.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await ref.update({ read: true });
    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    console.error('Failed to update notification:', err);
    return res.status(500).json({ error: 'Server error updating notification status' });
  }
});

/**
 * DELETE /api/notifications/:id
 * Dismisses/deletes a notification.
 */
router.delete('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const ref = db.collection('notifications').doc(id);
    const doc = await ref.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await ref.delete();
    return res.json({ success: true, message: 'Notification dismissed successfully' });
  } catch (err) {
    console.error('Failed to delete notification:', err);
    return res.status(500).json({ error: 'Server error deleting notification' });
  }
});

module.exports = router;
