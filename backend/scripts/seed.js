// scripts/seed.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — DATABASE SEED SCRIPT                     ║
// ║  Populates Firestore with all default teachers, classes,     ║
// ║  and learning paths. Run via "npm run seed"                  ║
// ╚══════════════════════════════════════════════════════════════╝

require('dotenv').config();
const { db } = require('../config/firebase');

const DEFAULT_TEACHERS = [
  {
    uid: 'AS',
    name: 'Sheikh Ahmad Siddiqui',
    email: 'ahmad@mahfouz.edu',
    role: 'teacher',
    spec: 'Tajweed & Hifz specialist',
    rate: '18',
    color: '#064e3b',
    isApproved: true,
    rating: 4.98,
    reviewsCount: 15,
    totalSessions: 312,
    totalHours: 1240,
    bio: 'Al-Azhar graduate with 12 years of experience in Tajweed rules.',
    languages: ['Arabic', 'English'],
    badges: ['Top Rated'],
    availability: [
      { day: 'Monday', time: '10:00', ampm: 'AM', label: 'Tajweed Articulation' },
      { day: 'Wednesday', time: '11:00', ampm: 'AM', label: 'Classical Arabic' },
      { day: 'Friday', time: '02:00', ampm: 'PM', label: 'Hifz Review' }
    ],
    earnings: { monthly: 450, total: 3200, hoursThisMonth: 25 },
    createdAt: new Date().toISOString()
  },
  {
    uid: 'FM',
    name: 'Ustadha Fatima Malik',
    email: 'fatima@mahfouz.edu',
    role: 'teacher',
    spec: "Children's Quran & Tafseer",
    rate: '15',
    color: '#065f46',
    isApproved: true,
    rating: 4.95,
    reviewsCount: 8,
    totalSessions: 217,
    totalHours: 890,
    bio: 'Specialist in teaching young learners with gentle methods.',
    languages: ['Arabic', 'English', 'Urdu'],
    badges: ['Kids Specialist'],
    availability: [
      { day: 'Tuesday', time: '04:30', ampm: 'PM', label: 'Juz Amma Memorization' },
      { day: 'Thursday', time: '04:30', ampm: 'PM', label: 'Quran Stories' }
    ],
    earnings: { monthly: 300, total: 1800, hoursThisMonth: 20 },
    createdAt: new Date().toISOString()
  },
  {
    uid: 'YA',
    name: 'Sheikh Yusuf Al-Ansari',
    email: 'yusuf@mahfouz.edu',
    role: 'teacher',
    spec: 'Classical Arabic & Quran',
    rate: '20',
    color: '#92400e',
    isApproved: true,
    rating: 5.0,
    reviewsCount: 2,
    totalSessions: 44,
    totalHours: 120,
    bio: 'PhD candidate in Quranic sciences, fluent in Arabic, French, and English.',
    languages: ['Arabic', 'English', 'French'],
    badges: ['Scholarly'],
    availability: [
      { day: 'Saturday', time: '09:00', ampm: 'AM', label: 'Advanced Grammar' }
    ],
    earnings: { monthly: 160, total: 960, hoursThisMonth: 8 },
    createdAt: new Date().toISOString()
  }
];

async function seedDatabase() {
  console.log('🌱 Starting Firestore seeding...');

  try {
    const batch = db.batch();

    // 1. Seed Teachers
    for (const teacher of DEFAULT_TEACHERS) {
      // Seed user profile doc
      const userRef = db.collection('users').doc(teacher.uid);
      batch.set(userRef, {
        uid: teacher.uid,
        name: teacher.name,
        displayName: teacher.name,
        email: teacher.email,
        role: 'teacher',
        photoURL: '',
        status: 'active',
        createdAt: teacher.createdAt
      });

      // Seed teacher profile doc
      const teacherRef = db.collection('teachers').doc(teacher.uid);
      batch.set(teacherRef, teacher);
      console.log(`✅ Queued teacher profile: ${teacher.name}`);
    }

    await batch.commit();
    console.log('🚀 Firestore seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('🔴 Seeding failed with error:', err);
    process.exit(1);
  }
}

seedDatabase();
