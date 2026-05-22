// src/app.js

class App {
  constructor() {
    this.sidebar = null;
    this.header = null;
    this.calendar = null;
    this.messages = null;
    this.classroom = null;
    this.currentActiveTab = 'dashboard';
    
    this.scheduledClasses = [];
    this.chatThreads = [];
    this.activeRole = 'student';

    this.init();
  }

  init() {
    const authService = window.authService;
    const dbService = window.dbService;

    // Detect Active Role based on HTML filename or query string fallback
    const path = window.location.pathname;
    if (path.includes('teacher')) {
      authService.setRole('teacher');
    } else if (path.includes('admin')) {
      authService.setRole('admin');
    } else if (path.includes('student')) {
      authService.setRole('student');
    } else {
      const params = new URLSearchParams(window.location.search);
      const roleParam = params.get('role');
      if (roleParam) {
        authService.setRole(roleParam);
      }
    }
    this.activeRole = authService.getCurrentRole();

    // ── Init RBAC context from stored session ───────────────────────────
    if (window.rbac) {
      window.rbac.initFromSession();
      console.log(`🔐 RBAC initialised — role: ${window.rbac.role}`);
    }

    // Check if user session exists, otherwise redirect to landing
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      // Create session fallback
      if (this.activeRole === 'student') {
        localStorage.setItem('mahfouz_user', JSON.stringify({
          uid: 'sim-yasmine-uid',
          displayName: 'Yasmine Al-Rashid',
          email: 'yasmine@mahfouz.edu',
          role: 'student'
        }));
      } else if (this.activeRole === 'teacher') {
        localStorage.setItem('mahfouz_user', JSON.stringify({
          uid: 'sim-ahmad-uid',
          displayName: 'Sheikh Ahmad Siddiqui',
          email: 'ahmad@mahfouz.edu',
          role: 'teacher'
        }));
      } else {
        localStorage.setItem('mahfouz_user', JSON.stringify({
          uid: 'sim-admin-uid',
          displayName: 'Academy Admin',
          email: 'admin@mahfouz.edu',
          role: 'admin'
        }));
      }
    }

    // Seed Local Database values if empty
    if (typeof dbService !== 'undefined' && typeof dbService.initLocalStorageDb === 'function') {
      dbService.initLocalStorageDb();
    } else {
      // Inline simple fallback initializer for local storage
      if (!localStorage.getItem('mahfouz_booked_classes')) {
        localStorage.setItem('mahfouz_booked_classes', JSON.stringify([
          { id: 'c1', teacherId: 'AS', teacherName: 'Sheikh Ahmad Siddiqui', time: '10:00', ampm: 'AM', title: 'Tajweed Articulation', status: 'today', statusText: 'Today at 10:00 AM', studentId: 'yasmine' },
          { id: 'c2', teacherId: 'KH', teacherName: 'Sheikh Khaled Al-Ghamdi', time: '04:30', ampm: 'PM', title: 'Juz Amma Memorization', status: 'soon', statusText: 'Starts in 30 mins', studentId: 'yasmine' },
          { id: 'c3', teacherId: 'AS', teacherName: 'Sheikh Ahmad Siddiqui', time: '11:00', ampm: 'AM', title: 'Tajweed Articulation', status: 'scheduled', statusText: 'May 23', studentId: 'yasmine' }
        ]));
      }
      if (!localStorage.getItem('mahfouz_chat_threads')) {
        localStorage.setItem('mahfouz_chat_threads', JSON.stringify([
          { id: 'AS', name: 'Sheikh Ahmad Siddiqui', avatarText: 'AS', avatarColor: '#064e3b', textColor: '#fff', lastMsg: 'Excellent progress, Yasmine! Review Al-Fatihah...', time: '10:14 AM', status: 'Active Mentor', unread: true },
          { id: 'KH', name: 'Sheikh Khaled Al-Ghamdi', avatarText: 'KH', avatarColor: '#1e3a8a', textColor: '#fff', lastMsg: 'Yes, our hifz review is tomorrow at 4:30 PM.', time: 'Yesterday', status: 'Active Mentor', unread: false }
        ]));
      }
    }

    // Initialize UI Sub-Components classically
    const SidebarClass = window.Sidebar;
    const HeaderClass = window.Header;
    const CalendarClass = window.Calendar;
    const MessagesClass = window.Messages;
    const ClassroomClass = window.Classroom;

    this.sidebar = new SidebarClass(this);
    this.header = new HeaderClass(this);
    this.calendar = new CalendarClass(this);
    this.messages = new MessagesClass(this);
    this.classroom = new ClassroomClass(this);

    // Initial load setup for selected role
    this.sidebar.setupRolePortal(this.activeRole);

    // Connect Real-Time Database Streams
    this.connectDatabaseListeners();

    // Setup visual components
    this.bindGlobalEvents();

    // Initialize custom Google / Firebase indicator
    if (typeof dbService !== 'undefined' && typeof dbService.createFirebaseIndicator === 'function') {
      dbService.createFirebaseIndicator();
    }

    // Trigger live Firestore Seeding ONLY on first visit (localStorage guard)
    const seedKey = `mahfouz_seeded_v2`;
    if (!localStorage.getItem(seedKey)) {
      if (typeof dbService !== 'undefined' && typeof dbService.seedFirebaseDb === 'function') {
        dbService.seedFirebaseDb().then(() => {
          localStorage.setItem(seedKey, 'true');
          console.log('✅ Initial seed complete');
        }).catch(console.error);
      }
    }
  }

  connectDatabaseListeners() {
    const dbService = window.dbService;
    if (!dbService) return;

    const role = this.activeRole;

    // ── Chat threads — all roles ──────────────────────────────────
    dbService.watchChatThreads(threads => {
      this.chatThreads = threads;
      if (this.messages) this.messages.updateThreads(threads);
    });

    // ── Student-specific listeners ────────────────────────────────
    if (role === 'student') {
      // 1. Scheduled classes for student
      dbService.watchScheduledClasses(classes => {
        this.scheduledClasses = classes;
        const currentUser = window.authService ? window.authService.getCurrentUser() : null;
        const studentUid = (currentUser && currentUser.role === 'student') ? currentUser.uid : 'yasmine';
        const filtered = classes.filter(c => c.studentId === studentUid || c.studentId === 'yasmine');
        if (this.calendar) {
          this.calendar.renderUpcomingClasses(filtered);
          this.calendar.renderStudentClassesTab(filtered);
        }
      });

      // 2. Teacher browse grid
      const teachersList = [
        { id: 'AS', name: 'Sheikh Ahmad Siddiqui', spec: 'Tajweed & Hifz specialist', rate: '$18', color: '#064e3b' },
        { id: 'KH', name: 'Sheikh Khaled Al-Ghamdi', spec: 'Classical Grammar scholar', rate: '$22', color: '#1e3a8a' },
        { id: 'AM', name: 'Ustadh Amr Al-Masri', spec: 'Quranic Tafseer specialist', rate: '$20', color: '#7c2d12' }
      ];
      if (this.calendar) this.calendar.renderPortalBrowseTeachers(teachersList);

      // 3. Surah progress checklist
      dbService.watchSurahProgress(surahs => {
        this.renderSurahProgressChecklist(surahs);
      });

      // 4. Student statistics metrics
      dbService.watchStudentMetrics(metrics => {
        this.renderStudentStatsPanel(metrics);
      });
    }

    // ── Teacher-specific listeners ────────────────────────────────
    if (role === 'teacher') {
      this._loadTeacherDashboard(dbService);
    }

    // ── Admin-specific listeners ──────────────────────────────────
    if (role === 'admin') {
      this._loadAdminDashboard(dbService);
    }
  }

  async _loadTeacherDashboard(dbService) {
    try {
      const currentUser = window.authService ? window.authService.getCurrentUser() : null;
      const teacherUid = (currentUser && currentUser.role === 'teacher') ? currentUser.uid : 'AS';

      // Load teacher profile
      const profile = await dbService.getTeacherProfile(teacherUid);
      if (profile) {
        const nameEl = document.getElementById('portalUserName');
        const avatarEl = document.getElementById('portalUserAvatar');
        if (nameEl) nameEl.textContent = profile.name || 'Sheikh Ahmad Siddiqui';
        if (avatarEl) avatarEl.textContent = (profile.name || 'AS').substring(0, 2).toUpperCase();
      }

      // Load teacher earnings
      const earnings = await dbService.getTeacherEarnings(teacherUid);
      const earningsEl = document.querySelector('[data-teacher-earnings]');
      if (earningsEl && earnings) earningsEl.textContent = `$${earnings.total || 2240}`;

      // Load today's classes for teacher
      dbService.watchScheduledClasses(classes => {
        const todayClasses = classes.filter(c => c.teacherId === teacherUid || c.teacherId === 'AS');
        const countEl = document.querySelector('[data-teacher-class-count]');
        if (countEl) countEl.textContent = todayClasses.length;
      });

      console.log('✅ Teacher dashboard data loaded');
    } catch (err) {
      console.warn('Teacher dashboard load:', err.message);
    }
  }

  async _loadAdminDashboard(dbService) {
    try {
      // Load platform analytics
      const analytics = await dbService.getPlatformAnalytics();

      // Update stat cards with real data
      const statsMap = {
        'adminStatTotalStudents': analytics.totalStudents,
        'adminStatTotalTeachers': analytics.totalTeachers,
        'adminStatTotalClasses': analytics.totalClasses,
        'adminStatRevenue': analytics.totalRevenue ? `$${analytics.totalRevenue.toLocaleString()}` : null,
      };
      Object.entries(statsMap).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el && val !== null && val !== undefined) el.textContent = val;
      });

      // Update DB collection badges
      const teachers = JSON.parse(localStorage.getItem('mahfouz_teachers') || '[]');
      const classes = JSON.parse(localStorage.getItem('mahfouz_scheduled_classes') || '[]');
      const surahs = JSON.parse(localStorage.getItem('mahfouz_surahs') || '[]');

      const teachBadge = document.getElementById('countTeachersBadge');
      const classBadge = document.getElementById('countClassesBadge');
      const surahBadge = document.getElementById('countSurahsBadge');

      if (teachBadge) teachBadge.textContent = teachers.length;
      if (classBadge) classBadge.textContent = classes.length;
      if (surahBadge) surahBadge.textContent = surahs.length;

      console.log('✅ Admin dashboard analytics loaded');
    } catch (err) {
      console.warn('Admin dashboard load:', err.message);
    }
  }


  switchPortalTab(tabName, sidebarItemElement) {
    this.currentActiveTab = tabName;

    // Update Sidebar visual item selections
    document.querySelectorAll('.sb-item').forEach(item => item.classList.remove('active'));
    if (sidebarItemElement) sidebarItemElement.classList.add('active');

    // Update Topbar header titles dynamically
    this.header.updateTitle(tabName);

    // Toggle Tab Container active views
    document.querySelectorAll('.dashboard-panel-view').forEach(panel => {
      panel.style.display = 'none';
      panel.classList.remove('active');
    });

    const activePanel = document.getElementById(`tab-${tabName}`) ||
                        document.getElementById(`tab-${this.activeRole}-${tabName}`) ||
                        document.getElementById(`tab-student-${tabName}`) || 
                        document.getElementById(`tab-teacher-${tabName}`) ||
                        document.getElementById(`tab-admin-${tabName}`) ||
                        document.getElementById(`tab-general-${tabName}`) ||
                        (tabName.startsWith('student-') ? document.getElementById(`tab-${tabName.replace('student-', '')}`) : null) ||
                        (tabName.startsWith('teacher-') ? document.getElementById(`tab-${tabName.replace('teacher-', '')}`) : null) ||
                        (tabName.startsWith('admin-') ? document.getElementById(`tab-${tabName.replace('admin-', '')}`) : null);
    if (activePanel) {
      activePanel.style.display = 'block';
      activePanel.classList.add('active');
    }
  }

  joinLiveClassroom(teacherId, teacherName, title, classId) {
    this.classroom.joinLiveClassroom(teacherId, teacherName, title, classId);
  }

  renderSurahProgressChecklist(surahs) {
    const list = document.getElementById('progressSurahChecklistContainer');
    if (!list) return;
    list.innerHTML = '';

    surahs.forEach(s => {
      const row = document.createElement('div');
      row.className = 'surah-row';
      row.innerHTML = `
        <div style="display:flex; gap:12px; align-items:center;">
          <input type="checkbox" id="surah-check-${s.id}" ${s.memorized ? 'checked' : ''} style="accent-color:var(--emerald);" />
          <div>
            <div style="font-weight:700; font-size:13.5px;">${window.mahfouzTranslate(s.name)}</div>
            <div style="font-size:11px; color:var(--text-muted);">${window.mahfouzTranslate(s.verses)} · ${window.mahfouzTranslate(s.type)}</div>
          </div>
        </div>
        <span class="badge ${s.memorized ? 'badge-completed' : 'badge-scheduled'}">
          ${window.mahfouzTranslate(s.memorized ? 'surah_memorized_label' : 'surah_studying_label')}
        </span>
      `;
      list.appendChild(row);

      const checkbox = row.querySelector('input[type="checkbox"]');
      checkbox.onchange = async () => {
        const dbService = window.dbService;
        try {
          await dbService.toggleSurahMemorized(s.id, checkbox.checked);
          if (checkbox.checked) {
            await dbService.incrementMetric('memorizedCount', 1);
          } else {
            await dbService.incrementMetric('memorizedCount', -1);
          }
        } catch (err) {
          console.error("Toggling surah failed:", err);
        }
      };
    });
  }

  renderStudentStatsPanel(metrics) {
    const hoursVal = document.getElementById('statsHoursCountValue');
    const completedVal = document.getElementById('statsCompletedCountValue');
    const memorizedVal = document.getElementById('statsMemorizedCountValue');

    if (hoursVal) hoursVal.textContent = metrics.hoursCount || 0;
    if (completedVal) completedVal.textContent = metrics.completedCount || 0;
    if (memorizedVal) memorizedVal.textContent = metrics.memorizedCount || 0;
  }

  bindGlobalEvents() {
    // Override manual celebration modals close clicks
    const celCloseBtn = document.querySelector('.cel-card .join-btn');
    if (celCloseBtn) {
      celCloseBtn.removeAttribute('onclick');
      celCloseBtn.addEventListener('click', () => {
        const overlay = document.getElementById('celebrationOverlay');
        if (overlay) overlay.classList.remove('active');
      });
    }

    // Multi-Language translation switcher
    const langSelect = document.getElementById('globalLanguageSelect');
    if (langSelect) {
      langSelect.value = localStorage.getItem('mahfouz_lang') || 'en';
      langSelect.addEventListener('change', (e) => {
        const lang = e.target.value;
        const i18n = window.mahfouzI18n;
        if (i18n && typeof i18n.setLanguage === 'function') {
          i18n.setLanguage(lang);
        } else {
          localStorage.setItem('mahfouz_lang', lang);
          window.location.reload();
        }
      });
    }

    // Listen to statistics change broadcast to update visual stats instantly
    window.addEventListener('storage_metrics_updated', () => {
      const stats = JSON.parse(localStorage.getItem('mahfouz_metrics') || '{}');
      this.renderStudentStatsPanel(stats);
    });
  }
}

// Instantiate App globally on load
window.addEventListener('DOMContentLoaded', () => {
  window.mahfouzApp = new App();

  // ── Expose Global Convenience Functions ─────────────────────────
  // These are called directly by HTML onclick attributes

  window.switchPortalTab = (tab, el) => {
    if (window.mahfouzApp) window.mahfouzApp.switchPortalTab(tab, el);
  };

  window.joinLiveClassroom = (teacherId, teacherName, title, classId) => {
    if (window.mahfouzApp) window.mahfouzApp.joinLiveClassroom(teacherId, teacherName, title, classId);
  };

  window.leaveLiveClassroom = () => {
    if (window.mahfouzApp && window.mahfouzApp.classroom) {
      window.mahfouzApp.classroom.leaveLiveClassroom();
    }
  };

  window.toggleGlobalDarkMode = () => {
    const root = document.documentElement;
    const isDark = root.classList.toggle('dark-mode');
    const btn = document.getElementById('darkModeToggleBtn');
    if (btn) {
      btn.innerHTML = isDark
        ? '<i class="ti ti-sun" style="vertical-align:-1px;margin-right:4px;" aria-hidden="true"></i> Light Mode'
        : '<i class="ti ti-moon" style="vertical-align:-1px;margin-right:4px;" aria-hidden="true"></i> Enable Dark Mode';
    }
    localStorage.setItem('mahfouz_dark', isDark ? '1' : '0');
  };

  // Restore dark mode preference
  if (localStorage.getItem('mahfouz_dark') === '1') {
    document.documentElement.classList.add('dark-mode');
    const btn = document.getElementById('darkModeToggleBtn');
    if (btn) btn.innerHTML = '<i class="ti ti-sun" style="vertical-align:-1px;margin-right:4px;" aria-hidden="true"></i> Light Mode';
  }
});
