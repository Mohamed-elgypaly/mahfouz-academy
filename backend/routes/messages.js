// routes/messages.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — CHAT MESSAGES ROUTER                     ║
// ║  Handles active chat threads and sends notifications         ║
// ╚══════════════════════════════════════════════════════════════╝

const express = require('express');
const router  = express.Router();
const { db }  = require('../config/firebase');
const { verifyToken }       = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const { v4: uuidv4 }        = require('uuid');

/**
 * GET /api/messages/threads
 * Retrieves the currently logged-in user's active chats (threads).
 */
router.get('/threads', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('chats')
      .where('participants', 'array-contains', req.user.uid)
      .get();

    const threads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // In-memory sort by last message timestamp desc
    threads.sort((a, b) => new Date(b.lastMessageTime || 0) - new Date(a.lastMessageTime || 0));

    return res.json(threads);
  } catch (err) {
    console.error('Failed to get chat threads:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/messages/threads/:threadId/messages
 * Retrieves messages inside a specific chat thread.
 */
router.get('/threads/:threadId/messages', verifyToken, async (req, res) => {
  const { threadId } = req.params;

  try {
    const threadDoc = await db.collection('chats').doc(threadId).get();
    if (!threadDoc.exists) {
      return res.status(404).json({ error: 'Chat thread not found' });
    }

    // Verify participant
    if (!threadDoc.data().participants.includes(req.user.uid)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const messagesSnapshot = await db.collection('chats')
      .doc(threadId)
      .collection('messages')
      .get();

    const messages = messagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // In-memory sort by timestamp ascending
    messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return res.json(messages);
  } catch (err) {
    console.error('Failed to get thread messages:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/messages/threads/:threadId/messages
 * Sends a message in a specific chat thread.
 */
router.post('/threads/:threadId/messages', verifyToken, validate(schemas.chatMessage), async (req, res) => {
  const { threadId } = req.params;
  const { text }     = req.body;

  try {
    const threadRef = db.collection('chats').doc(threadId);
    const threadDoc = await threadRef.get();

    if (!threadDoc.exists) {
      return res.status(404).json({ error: 'Chat thread not found' });
    }

    const threadData = threadDoc.data();
    if (!threadData.participants.includes(req.user.uid)) {
      return res.status(403).json({ error: 'Access denied to this chat thread' });
    }

    const messageId = uuidv4();
    const timestamp = new Date().toISOString();
    const newMessage = {
      id: messageId,
      senderId: req.user.uid,
      text,
      timestamp,
    };

    // 1. Add message sub-collection doc
    await threadRef.collection('messages').doc(messageId).set(newMessage);

    // 2. Update parent thread meta information
    await threadRef.update({
      lastMessage: text,
      lastSenderId: req.user.uid,
      lastMessageTime: timestamp,
      unread: true, // simplified
    });

    // 3. Create a real-time notification record for recipient
    const recipientId = threadData.participants.find(p => p !== req.user.uid);
    if (recipientId) {
      const userRef = db.collection('users').doc(req.user.uid);
      const userDoc = await userRef.get();
      const senderName = userDoc.exists ? userDoc.data().displayName : 'Someone';

      const notifId = uuidv4();
      await db.collection('notifications').doc(notifId).set({
        id: notifId,
        userId: recipientId,
        type: 'message',
        title: `New Message from ${senderName}`,
        body: text.length > 60 ? `${text.slice(0, 57)}...` : text,
        read: false,
        createdAt: timestamp,
        data: { threadId },
      });
    }

    return res.status(201).json({ success: true, message: newMessage });
  } catch (err) {
    console.error('Failed to send message:', err);
    return res.status(500).json({ error: 'Server failed to deliver message' });
  }
});

module.exports = router;
