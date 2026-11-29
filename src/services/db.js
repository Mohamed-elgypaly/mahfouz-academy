// src/services/db.js
// ╔══════════════════════════════════════════════════════════════════════╗
// ║    MAHFOUZ ACADEMY — UNIFIED BACKEND & DATABASE SERVICE LAYER        ║
// ║  Single unified API for all Firestore + LocalStorage operations.   ║
// ║  Supports Student, Teacher, and Admin flows.                     ║
// ╚══════════════════════════════════════════════════════════════════════╝

import { rbac } from './rbac.js';

// ── INTERNAL DATABASE REFS ───────────────────────────────────────────────
const getDb = () => window.db;
const isLive = () => !!window.firebaseActive;
const fv = () => window.firebase?.firestore?.FieldValue;
const now = () => fv()?.serverTimestamp() ?? Date.now();
const genId = () => 'local_' + Math.random().toString(36).slice(2, 11);

// Helper for LocalStorage
function ls(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function lsSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// ── DEFAULT BACKUP DATA FOR SANDBOX ──────────────────────────────────────
const DEFAULT_TEACHERS = [
  { id: 'AS', name: 'Sheikh Ahmad Siddiqui', email: 'ahmad@mahfouz.edu', role: 'teacher',
    spec: 'Tajweed & Hifz specialist', rate: '$18', color: '#064e3b',
    isApproved: true, rating: 4.98, totalSessions: 312, totalHours: 1240,
    bio: 'Al-Azhar graduate with 12 years of experience in Tajweed rules.',
    languages: ['Arabic', 'English'], badges: ['Top Rated'] },
  { id: 'FM', name: 'Ustadha Fatima Malik', email: 'fatima@mahfouz.edu', role: 'teacher',
    spec: "Children's Quran & Tafseer", rate: '$15', color: '#065f46',
    isApproved: true, rating: 4.95, totalSessions: 217, totalHours: 890,
    bio: 'Specialist in teaching young learners with gentle methods.',
    languages: ['Arabic', 'English', 'Urdu'], badges: ['Kids Specialist'] },
  { id: 'YA', name: 'Sheikh Yusuf Al-Ansari', email: 'yusuf@mahfouz.edu', role: 'teacher',
    spec: 'Classical Arabic & Quran', rate: '$20', color: '#92400e',
    isApproved: true, rating: 5.0, totalSessions: 44, totalHours: 120,
    bio: 'PhD candidate in Quranic sciences, fluent in Arabic, French, and English.',
    languages: ['Arabic', 'English', 'French'], badges: ['Scholarly'] },
];

const DEFAULT_CLASSES = [
  { id: 'c1', teacherId: 'AS', teacherName: 'Sheikh Ahmad Siddiqui', time: '10:00', ampm: 'AM', title: 'Tajweed Articulation', status: 'today', statusText: 'Today at 10:00 AM', studentId: 'yasmine' },
  { id: 'c2', teacherId: 'FM', teacherName: 'Ustadha Fatima Malik', time: '04:30', ampm: 'PM', title: 'Juz Amma Memorization', status: 'soon', statusText: 'Starts in 30 mins', studentId: 'yasmine' },
  { id: 'c3', teacherId: 'YA', teacherName: 'Sheikh Yusuf Al-Ansari', time: '11:00', ampm: 'AM', title: 'Classical Arabic Grammar', status: 'scheduled', statusText: 'May 23', studentId: 'yasmine' }
];

const DEFAULT_CHATS = [
  { id: 'AS', name: 'Sheikh Ahmad Siddiqui', avatarText: 'AS', avatarColor: '#064e3b', textColor: '#fff', lastMsg: 'Excellent progress, Yasmine! Review Al-Fatihah...', time: '10:14 AM', status: 'Active Mentor', unread: true },
  { id: 'FM', name: 'Ustadha Fatima Malik', avatarText: 'FM', avatarColor: '#1e3a8a', textColor: '#fff', lastMsg: 'Yes, our hifz review is tomorrow at 4:30 PM.', time: 'Yesterday', status: 'Active Mentor', unread: false }
];

const DEFAULT_MESSAGES = {
  'AS': [
    { senderId: 'AS', text: 'Assalamu alaykum Yasmine. I hope you are well. Are you ready for our Tajweed session today?', time: '9:00 AM', timestamp: 1 },
    { senderId: 'yasmine', text: 'Wa alaykum assalam Sheikh. Yes, absolutely! I was just practicing the throat letters.', time: '9:05 AM', timestamp: 2 },
    { senderId: 'AS', text: 'Masha\'Allah, very pleased to hear that. Please review the Makhraj chart before our session today…', time: '9:14 AM', timestamp: 3 }
  ],
  'FM': [
    { senderId: 'FM', text: 'Assalamu alaykum, did you have a chance to look at the verb tables?', time: 'Yesterday', timestamp: 1 },
    { senderId: 'yasmine', text: 'Wa alaykum assalam. Yes, I completed the exercises.', time: 'Yesterday', timestamp: 2 },
    { senderId: 'FM', text: 'Excellent progress on Surah Al-Mulk grammar rules!', time: 'Yesterday', timestamp: 3 }
  ]
};

const DEFAULT_SURAHS = [
  { id: 114, name: 'An-Nas', verses: '6 verses', type: 'Makkiyah', memorized: true },
  { id: 113, name: 'Al-Falaq', verses: '5 verses', type: 'Makkiyah', memorized: true },
  { id: 112, name: 'Al-Ikhlas', verses: '4 verses', type: 'Makkiyah', memorized: true },
  { id: 111, name: 'Al-Masad', verses: '5 verses', type: 'Makkiyah', memorized: true },
  { id: 110, name: 'An-Nasr', verses: '3 verses', type: 'Madaniyah', memorized: true },
  { id: 109, name: 'Al-Kafirun', verses: '6 verses', type: 'Makkiyah', memorized: false },
  { id: 108, name: 'Al-Kauthar', verses: '3 verses', type: 'Makkiyah', memorized: true },
  { id: 107, name: 'Al-Ma\'un', verses: '7 verses', type: 'Makkiyah', memorized: false },
  { id: 106, name: 'Quraish', verses: '4 verses', type: 'Makkiyah', memorized: false },
  { id: 105, name: 'Al-Fil', verses: '5 verses', type: 'Makkiyah', memorized: false }
];

const DEFAULT_METRICS = {
  streakCount: 5,
  completedCount: 48,
  hoursCount: 36
};

// ── LOCAL STORAGE INITIALIZATION ─────────────────────────────────────────
export function initLocalStorageDb() {
  if (!localStorage.getItem('mahfouz_teachers')) {
    localStorage.setItem('mahfouz_teachers', JSON.stringify(DEFAULT_TEACHERS));
  }
  if (!localStorage.getItem('mahfouz_scheduled_classes')) {
    localStorage.setItem('mahfouz_scheduled_classes', JSON.stringify(DEFAULT_CLASSES));
  }
  if (!localStorage.getItem('mahfouz_chat_threads')) {
    localStorage.setItem('mahfouz_chat_threads', JSON.stringify(DEFAULT_CHATS));
  }
  if (!localStorage.getItem('mahfouz_chat_messages')) {
    localStorage.setItem('mahfouz_chat_messages', JSON.stringify(DEFAULT_MESSAGES));
  }
  if (!localStorage.getItem('mahfouz_surahs')) {
    localStorage.setItem('mahfouz_surahs', JSON.stringify(DEFAULT_SURAHS));
  }
  if (!localStorage.getItem('mahfouz_metrics')) {
    localStorage.setItem('mahfouz_metrics', JSON.stringify(DEFAULT_METRICS));
  }
}

// ── FIREBASE/SANDBOX INDICATOR BADGE ─────────────────────────────────────
export function createFirebaseIndicator() {
  const oldIndicator = document.getElementById('firebase-indicator-badge');
  if (oldIndicator) oldIndicator.remove();

  const badge = document.createElement('div');
  badge.id = 'firebase-indicator-badge';

  const lang = localStorage.getItem('mahfouz_lang') || 'en';
  const textConnected = lang === 'ar' ? "متصل بقاعدة البيانات" : "Firebase Connected";
  const textSandbox = lang === 'ar' ? "يعمل بنظام المزامنة المحلي" : "Firebase Sandbox Fallback";

  if (isLive()) {
    badge.className = 'connected';
    badge.innerHTML = `<span class="status-dot"></span> <span data-i18n="firebase_connected">${textConnected}</span>`;
    badge.title = "Connected live to Google Firebase Firestore!";
  } else {
    badge.className = 'sandbox';
    badge.innerHTML = `<span class="status-dot"></span> <span data-i18n="firebase_sandbox">${textSandbox}</span>`;
    badge.title = "Sandbox Mode: Using LocalStorage. Connect real database in src/config/firebase.js";
  }

  document.body.appendChild(badge);
}

// ── 1. USER PROFILES ─────────────────────────────────────────────────────
export async function getUserProfile(uid) {
  if (isLive()) {
    const snap = await getDb().collection('users').doc(uid).get();
    return snap.exists ? snap.data() : null;
  }
  const users = ls('mahfouz_users', {});
  return users[uid] ?? null;
}

export async function upsertUserProfile(uid, data) {
  const payload = { ...data, uid, updatedAt: now() };
  if (isLive()) {
    await getDb().collection('users').doc(uid).set(payload, { merge: true });
  } else {
    const users = ls('mahfouz_users', {});
    users[uid] = { ...(users[uid] ?? {}), ...payload };
    lsSet('mahfouz_users', users);
  }
  return payload;
}

// ── 2. TEACHERS & SCHOLARS ───────────────────────────────────────────────
export async function getTeachers() {
  if (isLive()) {
    const snap = await getDb().collection('teachers').get();
    return snap.docs.map(d => d.data());
  }
  return ls('mahfouz_teachers', []);
}
export const getAllTeachers = getTeachers; // alias

export async function getTeacherProfile(uid) {
  if (isLive()) {
    const snap = await getDb().collection('teachers').doc(uid).get();
    return snap.exists ? snap.data() : null;
  }
  const list = ls('mahfouz_teachers', []);
  return list.find(t => t.id === uid) ?? null;
}

export async function upsertTeacherProfile(uid, data) {
  rbac.require('edit_own_teacher_profile');
  const payload = { ...data, id: uid, updatedAt: now() };
  if (isLive()) {
    await getDb().collection('teachers').doc(uid).set(payload, { merge: true });
  } else {
    const list = ls('mahfouz_teachers', []);
    const idx = list.findIndex(t => t.id === uid);
    idx >= 0 ? list.splice(idx, 1, { ...list[idx], ...payload }) : list.push(payload);
    lsSet('mahfouz_teachers', list);
  }
  return payload;
}

export async function approveTeacher(uid, approved = true) {
  rbac.require('approve_teacher');
  if (isLive()) {
    await getDb().collection('teachers').doc(uid).update({ isApproved: approved, approvedAt: now() });
    await getDb().collection('users').doc(uid).update({ status: approved ? 'active' : 'suspended' });
  } else {
    const list = ls('mahfouz_teachers', []);
    const t = list.find(x => x.id === uid);
    if (t) {
      t.isApproved = approved;
      lsSet('mahfouz_teachers', list);
    }
    // Also toggle in users
    const users = ls('mahfouz_users', {});
    if (users[uid]) {
      users[uid].status = approved ? 'active' : 'suspended';
      lsSet('mahfouz_users', users);
    }
  }
}

export async function setAvailability(teacherUid, slots) {
  rbac.require('set_availability');
  if (isLive()) {
    const ref = getDb().collection('teachers').doc(teacherUid).collection('availability');
    const existing = await ref.get();
    const batch = getDb().batch();
    existing.docs.forEach(d => batch.delete(d.ref));
    slots.forEach((slot, i) => batch.set(ref.doc(`slot_${i}`), { ...slot, teacherId: teacherUid }));
    await batch.commit();
  } else {
    lsSet(`mahfouz_availability_${teacherUid}`, slots);
  }
}

export async function getAvailability(teacherUid) {
  if (isLive()) {
    const snap = await getDb().collection('teachers').doc(teacherUid).collection('availability').get();
    return snap.docs.map(d => d.data());
  }
  return ls(`mahfouz_availability_${teacherUid}`, []);
}

export async function getTeacherEarnings(teacherUid) {
  if (rbac.isAdmin || (rbac.isTeacher && rbac.uid === teacherUid)) {
    if (isLive()) {
      const snap = await getDb().collection('teachers').doc(teacherUid).collection('earnings').get();
      return snap.docs.map(d => d.data());
    }
    return ls(`mahfouz_earnings_${teacherUid}`, []);
  }
  throw new Error('🔴 RBAC: Cannot view earnings for other teachers');
}

// ── 3. STUDENTS & ANALYTICS PROGRESS ─────────────────────────────────────
export async function getStudentProfile(uid) {
  if (rbac.uid !== uid && !rbac.isAdmin && !rbac.isTeacher) {
    throw new Error('🔴 RBAC: Cannot view other students');
  }
  if (isLive()) {
    const snap = await getDb().collection('students').doc(uid).get();
    return snap.exists ? snap.data() : null;
  }
  const users = ls('mahfouz_students', {});
  return users[uid] ?? null;
}

export async function getAllStudents() {
  rbac.require('view_all_students');
  if (isLive()) {
    const snap = await getDb().collection('students').get();
    return snap.docs.map(d => d.data());
  }
  return Object.values(ls('mahfouz_students', {}));
}

// watch Surahs
export function watchSurahProgress(callback) {
  const currentUser = window.authService ? window.authService.getCurrentUser() : null;
  const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';
  if (isLive()) {
    return getDb()
      .collection('students').doc(studentUid)
      .collection('progress')
      .orderBy('id', 'desc')
      .onSnapshot(snap => callback(snap.docs.map(d => d.data())), error => console.warn("Snapshot error:", error));
  }
  const run = () => callback(ls('mahfouz_surahs', DEFAULT_SURAHS));
  run();
  window.addEventListener('mahfouz_surahs_updated', run);
  return () => window.removeEventListener('mahfouz_surahs_updated', run);
}

export async function toggleSurahMemorized(surahId, currentState) {
  const currentUser = window.authService ? window.authService.getCurrentUser() : null;
  const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';
  const newState = !currentState;
  if (isLive()) {
    await getDb().collection('students').doc(studentUid)
      .collection('progress').doc(surahId.toString())
      .update({ memorized: newState, updatedAt: now() });
  } else {
    const list = ls('mahfouz_surahs', DEFAULT_SURAHS);
    const s = list.find(x => x.id == surahId);
    if (s) {
      s.memorized = newState;
      lsSet('mahfouz_surahs', list);
    }
    window.dispatchEvent(new Event('mahfouz_surahs_updated'));
  }
}

// Student metrics watcher
export function watchStudentMetrics(callback) {
  const currentUser = window.authService ? window.authService.getCurrentUser() : null;
  const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';
  if (isLive()) {
    return getDb()
      .collection('students').doc(studentUid)
      .collection('metrics').doc('dashboard')
      .onSnapshot(snap => {
        if (snap.exists) callback(snap.data());
      }, error => console.warn("Snapshot error metrics:", error));
  }
  const run = () => callback(ls('mahfouz_metrics', DEFAULT_METRICS));
  run();
  window.addEventListener('mahfouz_metrics_updated', run);
  return () => window.removeEventListener('mahfouz_metrics_updated', run);
}

export async function incrementMetric(field, amount = 1) {
  const currentUser = window.authService ? window.authService.getCurrentUser() : null;
  const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';
  if (isLive()) {
    const ref = getDb().collection('students').doc(studentUid).collection('metrics').doc('dashboard');
    await getDb().runTransaction(async tx => {
      const doc = await tx.get(ref);
      const current = doc.exists ? doc.data()[field] || 0 : 0;
      tx.set(ref, { [field]: current + amount }, { merge: true });
    });
  } else {
    const m = ls('mahfouz_metrics', DEFAULT_METRICS);
    m[field] = (m[field] || 0) + amount;
    lsSet('mahfouz_metrics', m);
    window.dispatchEvent(new Event('mahfouz_metrics_updated'));
  }
}

// ── 4. SCHEDULED CLASSES & BOOKINGS ──────────────────────────────────────
export async function bookNewClass(classData) {
  const currentUser = (window.authService && typeof window.authService.getCurrentUser === 'function')
    ? window.authService.getCurrentUser()
    : null;
  const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';

  const payload = {
    ...classData,
    studentId: studentUid,
    status: 'scheduled',
    createdAt: now(),
  };
  if (isLive()) {
    const ref = await getDb().collection('classes').add(payload);
    return { id: ref.id, ...payload };
  } else {
    const id = genId();
    const list = ls('mahfouz_scheduled_classes', DEFAULT_CLASSES);
    list.push({ id, ...payload });
    lsSet('mahfouz_scheduled_classes', list);
    window.dispatchEvent(new Event('mahfouz_classes_updated'));
    return { id, ...payload };
  }
}
export const bookClass = bookNewClass; // alias

export function watchScheduledClasses(callback) {
  if (isLive()) {
    const currentUser = (window.authService && typeof window.authService.getCurrentUser === 'function')
      ? window.authService.getCurrentUser()
      : null;

    let query = getDb().collection('classes');
    if (currentUser) {
      if (currentUser.role === 'student') {
        query = query.where('studentId', '==', currentUser.uid);
      } else if (currentUser.role === 'teacher') {
        query = query.where('teacherId', '==', currentUser.uid);
      }
    }

    return query.onSnapshot(snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Sort in memory by createdAt descending
      data.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      callback(data);
    }, error => {
      console.warn("⚠️ Snapshot error in watchScheduledClasses:", error.message);
    });
  }
  const run = () => {
    const list = ls('mahfouz_scheduled_classes', DEFAULT_CLASSES);
    const landingBookings = ls('mahfouz_booked_classes', []);
    const merged = [...list];
    landingBookings.forEach((b, i) => {
      const parts = b.time?.split(' ') || ['10:00', 'AM'];
      merged.push({
        id: `booked_${i}`,
        time: parts[0] || '10:00',
        ampm: parts[1] || 'AM',
        title: b.title || 'Quran Study Session',
        teacherName: b.teacher || 'Sheikh Ahmad Siddiqui',
        teacherId: b.teacher?.includes('Fatima') ? 'FM' : b.teacher?.includes('Yusuf') ? 'YA' : 'AS',
        status: 'scheduled',
        statusText: `May ${b.day}`,
        studentId: 'yasmine'
      });
    });
    callback(merged);
  };
  run();
  ['mahfouz_classes_updated', 'storage'].forEach(e => window.addEventListener(e, run));
  return () => ['mahfouz_classes_updated', 'storage'].forEach(e => window.removeEventListener(e, run));
}
export const watchClasses = watchScheduledClasses; // alias

export async function updateClassStatus(classId, status, notes = '') {
  const statusText = status === 'completed' ? 'Alhamdulillah Completed' : status;
  if (isLive()) {
    await getDb().collection('classes').doc(classId).update({
      status,
      statusText,
      teacherNotes: notes,
      updatedAt: now()
    });
  } else {
    if (classId.toString().startsWith('booked_')) {
      const idx = parseInt(classId.split('_')[1]);
      const bookings = ls('mahfouz_booked_classes', []);
      bookings.splice(idx, 1);
      lsSet('mahfouz_booked_classes', bookings);
    } else {
      const list = ls('mahfouz_scheduled_classes', DEFAULT_CLASSES);
      const cls = list.find(c => c.id == classId);
      if (cls) {
        cls.status = status;
        cls.statusText = statusText;
        cls.teacherNotes = notes;
        lsSet('mahfouz_scheduled_classes', list);
      }
    }
    window.dispatchEvent(new Event('mahfouz_classes_updated'));
  }
}

// ── 5. SCHOLASTIC REVIEWS & MODERATION ────────────────────────────────────
export async function writeReview(classId, teacherId, rating, comment) {
  if (rating < 1 || rating > 5) throw new Error('Rating must be 1–5');
  const payload = {
    classId,
    teacherId,
    studentId: 'yasmine',
    rating,
    comment,
    createdAt: now(),
  };
  if (isLive()) {
    const ref = await getDb().collection('reviews').add(payload);
    await _recalcTeacherRating(teacherId);
    return { id: ref.id, ...payload };
  } else {
    const id = genId();
    const reviews = ls('mahfouz_reviews', []);
    reviews.push({ id, ...payload });
    lsSet('mahfouz_reviews', reviews);
    return { id, ...payload };
  }
}

export async function getTeacherReviews(teacherId) {
  if (isLive()) {
    const snap = await getDb().collection('reviews').where('teacherId', '==', teacherId).orderBy('createdAt', 'desc').get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  return ls('mahfouz_reviews', []).filter(r => r.teacherId === teacherId);
}

async function _recalcTeacherRating(teacherId) {
  if (!isLive()) return;
  const snap = await getDb().collection('reviews').where('teacherId', '==', teacherId).get();
  const ratings = snap.docs.map(d => d.data().rating);
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
  await getDb().collection('teachers').doc(teacherId).update({
    rating: Math.round(avg * 100) / 100,
    totalReviews: ratings.length,
  });
}

// ── 6. DIRECT CHATS & MESSAGES ───────────────────────────────────────────
export function watchChatThreads(callback) {
  if (isLive()) {
    const currentUser = (window.authService && typeof window.authService.getCurrentUser === 'function')
      ? window.authService.getCurrentUser()
      : null;

    let query = getDb().collection('chats');
    if (currentUser) {
      query = query.where('participants', 'array-contains', currentUser.uid);
    }

    return query.onSnapshot(snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Sort in memory by updatedAt descending
      data.sort((a, b) => {
        const timeA = a.updatedAt?.seconds || 0;
        const timeB = b.updatedAt?.seconds || 0;
        return timeB - timeA;
      });
      callback(data);
    }, error => {
      console.warn("⚠️ Snapshot error in watchChatThreads:", error.message);
    });
  }
  const run = () => callback(ls('mahfouz_chat_threads', DEFAULT_CHATS));
  run();
  window.addEventListener('mahfouz_chats_updated', run);
  return () => window.removeEventListener('mahfouz_chats_updated', run);
}

export function watchChatMessages(chatId, callback) {
  if (isLive()) {
    return getDb().collection('chats').doc(chatId).collection('messages')
      .orderBy('timestamp', 'asc')
      .onSnapshot(snap => callback(snap.docs.map(d => d.data())), error => console.warn("Snapshot error messages:", error));
  }
  const run = () => {
    const allMsgs = ls('mahfouz_chat_messages', DEFAULT_MESSAGES);
    callback(allMsgs[chatId] || []);
  };
  run();
  window.addEventListener('storage_messages_updated', run);
  return () => window.removeEventListener('storage_messages_updated', run);
}

export async function sendMessage(chatId, senderRole, text) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const senderId = senderRole === 'student' ? 'yasmine' : chatId;
  const payload = { senderId, text, time, timestamp: now() };

  if (isLive()) {
    await getDb().collection('chats').doc(chatId).collection('messages').add(payload);
    await getDb().collection('chats').doc(chatId).update({ lastMsg: text, updatedAt: now() });
  } else {
    const msgs = ls('mahfouz_chat_messages', DEFAULT_MESSAGES);
    msgs[chatId] = [...(msgs[chatId] || []), payload];
    lsSet('mahfouz_chat_messages', msgs);

    const threads = ls('mahfouz_chat_threads', DEFAULT_CHATS);
    const match = threads.find(t => t.id === chatId);
    if (match) {
      match.lastMsg = text;
      match.time = time;
      match.unread = senderRole === 'student';
      lsSet('mahfouz_chat_threads', threads);
    }
    window.dispatchEvent(new Event('storage_messages_updated'));
    window.dispatchEvent(new Event('mahfouz_chats_updated'));
  }
}
export const sendChatMessage = sendMessage; // alias

// ── 7. NOTIFICATIONS ─────────────────────────────────────────────────────
export async function getNotifications(uid) {
  if (isLive()) {
    const snap = await getDb().collection('notifications').doc(uid)
      .collection('items').orderBy('createdAt', 'desc').limit(30).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  return ls(`mahfouz_notifs_${uid}`, []);
}

export async function markNotifRead(uid, notifId) {
  if (isLive()) {
    await getDb().collection('notifications').doc(uid).collection('items').doc(notifId).update({ read: true });
  } else {
    const notifs = ls(`mahfouz_notifs_${uid}`, []);
    const n = notifs.find(x => x.id === notifId);
    if (n) {
      n.read = true;
      lsSet(`mahfouz_notifs_${uid}`, notifs);
    }
  }
}

export async function pushNotification(targetUid, { type, titleEn, titleAr, descEn, descAr, icon = 'ti-bell' }) {
  const payload = { type, titleEn, titleAr, descEn, descAr, icon, read: false, createdAt: now() };
  if (isLive()) {
    await getDb().collection('notifications').doc(targetUid).collection('items').add(payload);
  } else {
    const notifs = ls(`mahfouz_notifs_${targetUid}`, []);
    notifs.unshift({ id: genId(), ...payload });
    lsSet(`mahfouz_notifs_${targetUid}`, notifs);
  }
}

// ── 8. ADMIN ANALYTICS ───────────────────────────────────────────────────
export async function getPlatformAnalytics() {
  if (isLive()) {
    const snap = await getDb().collection('analytics').doc('platform').get();
    return snap.exists ? snap.data() : {};
  }
  const teachers = ls('mahfouz_teachers', DEFAULT_TEACHERS).length;
  const classes = ls('mahfouz_scheduled_classes', DEFAULT_CLASSES).length;
  return {
    totalTeachers: teachers,
    totalStudents: 1,
    totalClasses: classes,
    completedClasses: 48,
    totalRevenue: 14240
  };
}

export async function getRevenueReport() {
  if (isLive()) {
    const snap = await getDb().collection('analytics').doc('revenue').get();
    return snap.exists ? snap.data() : {};
  }
  return { totalRevenue: 14240, thisMonth: 2240, currency: 'USD' };
}

export async function ensureUserProfileExists(uid, role, email, displayName) {
  if (!isLive()) return;
  console.log(`🔍 Ensuring user profile exists for ${uid} (${role})...`);
  const db = getDb();
  
  // Check users collection first
  const userSnap = await db.collection('users').doc(uid).get();
  if (userSnap.exists) {
    console.log(`✅ User profile already exists in Firestore for ${uid}`);
    return;
  }

  console.log(`🌱 Creating new secure profile for ${uid} in Firestore...`);
  
  const userPayload = {
    uid: uid,
    name: displayName,
    email: email,
    role: role,
    status: 'active',
    createdAt: now()
  };

  const batch = db.batch();
  batch.set(db.collection('users').doc(uid), userPayload, { merge: true });

  if (role === 'student') {
    batch.set(db.collection('students').doc(uid), userPayload, { merge: true });
    
    // Copy template progress
    console.log(`📚 Copying seeded template surah progress for ${uid}...`);
    try {
      const progressSnap = await db.collection('students').doc('yasmine').collection('progress').get();
      progressSnap.forEach(doc => {
        const newRef = db.collection('students').doc(uid).collection('progress').doc(doc.id);
        batch.set(newRef, doc.data());
      });
    } catch (e) {
      console.warn("⚠️ Failed to copy progress subcollection from template, seeding defaults:", e);
      for (const s of DEFAULT_SURAHS) {
        const newRef = db.collection('students').doc(uid).collection('progress').doc(s.id.toString());
        batch.set(newRef, s);
      }
    }

    // Copy template metrics
    console.log(`📊 Copying seeded template metrics for ${uid}...`);
    try {
      const metricsSnap = await db.collection('students').doc('yasmine').collection('metrics').doc('dashboard').get();
      if (metricsSnap.exists) {
        batch.set(db.collection('students').doc(uid).collection('metrics').doc('dashboard'), metricsSnap.data());
      } else {
        batch.set(db.collection('students').doc(uid).collection('metrics').doc('dashboard'), DEFAULT_METRICS);
      }
    } catch (e) {
      batch.set(db.collection('students').doc(uid).collection('metrics').doc('dashboard'), DEFAULT_METRICS);
    }

    // Copy template classes
    console.log(`📅 Copying default classes for new student ${uid}...`);
    DEFAULT_CLASSES.forEach((c, idx) => {
      const classId = `class_seeded_${uid}_${idx}`;
      batch.set(db.collection('classes').doc(classId), {
        ...c,
        id: classId,
        studentId: uid,
        createdAt: new Date().toISOString()
      });
    });

    // Copy template chats and messages
    console.log(`💬 Copying default chats & messages for new student ${uid}...`);
    DEFAULT_CHATS.forEach((chat) => {
      const threadId = `chat_seeded_${uid}_${chat.id}`;
      batch.set(db.collection('chats').doc(threadId), {
        ...chat,
        id: threadId,
        participants: [uid, chat.id]
      });

      const messages = DEFAULT_MESSAGES[chat.id] || [];
      messages.forEach((msg, mIdx) => {
        const msgId = `msg_${mIdx}`;
        batch.set(db.collection('chats').doc(threadId).collection('messages').doc(msgId), {
          ...msg,
          id: msgId,
          senderId: msg.senderId === 'yasmine' ? uid : msg.senderId,
          timestamp: new Date().toISOString()
        });
      });
    });
  } else if (role === 'teacher') {
    // Copy teacher profile data
    let teacherPayload = {
      id: uid,
      name: displayName,
      email: email,
      role: 'teacher',
      spec: "Tajweed & Hifz specialist",
      rate: "$18",
      color: "#064e3b",
      isApproved: true,
      rating: 4.98,
      totalSessions: 12,
      totalHours: 24,
      bio: "Al-Azhar graduate with experience in Tajweed and Quranic memorization.",
      languages: ["Arabic", "English"],
      badges: ["Top Rated"]
    };

    try {
      const templateSnap = await db.collection('teachers').doc('AS').get();
      if (templateSnap.exists) {
        teacherPayload = { ...templateSnap.data(), id: uid, name: displayName, email: email };
      }
    } catch (e) {
      console.warn("⚠️ Failed to copy teacher template, using defaults:", e);
    }

    batch.set(db.collection('teachers').doc(uid), teacherPayload, { merge: true });

    // Seed default availability slots
    const availRef = db.collection('teachers').doc(uid).collection('availability');
    const defaultSlots = [
      { day: 'Mon', time: '9:00', ampm: 'AM', label: 'Mon 9:00 AM' },
      { day: 'Wed', time: '2:00', ampm: 'PM', label: 'Wed 2:00 PM' },
      { day: 'Fri', time: '10:00', ampm: 'AM', label: 'Fri 10:00 AM' }
    ];
    defaultSlots.forEach((slot, i) => {
      batch.set(availRef.doc(`slot_${i}`), { ...slot, teacherId: uid });
    });
  } else if (role === 'admin') {
    batch.set(db.collection('admins').doc(uid), userPayload, { merge: true });
  }

  await batch.commit();
  console.log(`✅ Finished creating secure Firestore profile for ${uid}`);
}

// ── 9. PLATFORM SEED DATABASE FUNCTION ───────────────────────────────────
export async function seedFirebaseDb() {
  console.log('🌱 Seeding database...');

  if (isLive()) {
    const db = getDb();
    const currentUser = window.authService ? window.authService.getCurrentUser() : null;
    if (!currentUser || currentUser.role !== 'admin') {
      console.log('🌱 Skipping seeding because only admin can seed the database.');
      return;
    }
    
    // Seed teachers
    for (const t of DEFAULT_TEACHERS) {
      await db.collection('teachers').doc(t.id).set(t, { merge: true });
      await db.collection('users').doc(t.id).set({ uid: t.id, name: t.name, email: t.email, role: 'teacher', status: 'active' }, { merge: true });
    }

    // Seed student
    const student = { uid: 'yasmine', name: 'Yasmine Al-Rashid', email: 'yasmine@mahfouz.edu', role: 'student', status: 'active' };
    await db.collection('users').doc('yasmine').set(student, { merge: true });
    await db.collection('students').doc('yasmine').set(student, { merge: true });

    // Seed classes
    for (const c of DEFAULT_CLASSES) {
      await db.collection('classes').doc(c.id).set(c, { merge: true });
    }

    // Seed surahs progress
    for (const s of DEFAULT_SURAHS) {
      await db.collection('students').doc('yasmine').collection('progress').doc(s.id.toString()).set(s, { merge: true });
    }

    // Seed student metrics
    await db.collection('students').doc('yasmine').collection('metrics').doc('dashboard').set(DEFAULT_METRICS, { merge: true });

    // Seed chats
    for (const ch of DEFAULT_CHATS) {
      await db.collection('chats').doc(ch.id).set(ch, { merge: true });
      const msgs = DEFAULT_MESSAGES[ch.id] || [];
      for (const m of msgs) {
        await db.collection('chats').doc(ch.id).collection('messages').add({
          senderId: m.senderId,
          text: m.text,
          time: m.time,
          timestamp: Date.now()
        });
      }
    }

    // Seed admin
    const admin = { uid: 'admin', name: 'Academy Admin', email: 'admin@mahfouz.edu', role: 'admin', status: 'active' };
    await db.collection('users').doc('admin').set(admin, { merge: true });

    // Seed analytics
    await db.collection('analytics').doc('platform').set({
      totalTeachers: 3,
      totalStudents: 1,
      totalClasses: 3,
      completedClasses: 48,
      totalRevenue: 14240,
      lastUpdated: now()
    }, { merge: true });

    console.log('✅ Live Firestore Seeding completed!');
  } else {
    // Clear and restore LocalStorage values
    localStorage.removeItem('mahfouz_teachers');
    localStorage.removeItem('mahfouz_scheduled_classes');
    localStorage.removeItem('mahfouz_chat_threads');
    localStorage.removeItem('mahfouz_chat_messages');
    localStorage.removeItem('mahfouz_surahs');
    localStorage.removeItem('mahfouz_metrics');
    localStorage.removeItem('mahfouz_booked_classes');

    initLocalStorageDb();

    // Trigger local events
    window.dispatchEvent(new Event('mahfouz_surahs_updated'));
    window.dispatchEvent(new Event('mahfouz_metrics_updated'));
    window.dispatchEvent(new Event('mahfouz_classes_updated'));
    window.dispatchEvent(new Event('mahfouz_chats_updated'));
    window.dispatchEvent(new Event('storage_messages_updated'));
    console.log('✅ Local Sandbox Storage successfully reset/seeded!');
  }
}
export const seedDatabase = seedFirebaseDb; // alias

// ── UNIFIED PUBLIC EXPORT ────────────────────────────────────────────────
const databaseService = {
  initLocalStorageDb,
  createFirebaseIndicator,
  getUserProfile,
  upsertUserProfile,
  getTeachers,
  getAllTeachers,
  getTeacherProfile,
  upsertTeacherProfile,
  approveTeacher,
  setAvailability,
  getAvailability,
  getTeacherEarnings,
  getStudentProfile,
  getAllStudents,
  watchSurahProgress,
  toggleSurahMemorized,
  watchStudentMetrics,
  incrementMetric,
  bookNewClass,
  bookClass,
  watchScheduledClasses,
  watchClasses,
  updateClassStatus,
  writeReview,
  getTeacherReviews,
  watchChatThreads,
  watchChatMessages,
  sendMessage,
  sendChatMessage,
  getNotifications,
  markNotifRead,
  pushNotification,
  getPlatformAnalytics,
  getRevenueReport,
  seedFirebaseDb,
  seedDatabase,
  ensureUserProfileExists
};

window.mahfouzDb = databaseService;
window.dbService = databaseService;
window.backend = databaseService;

export default databaseService;
