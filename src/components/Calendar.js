// src/components/Calendar.js

class Calendar {
  constructor(app) {
    this.app = app;
    this.init();
  }

  init() {
    this.bindEvents();
  }

  renderUpcomingClasses(scheduledClasses) {
    const container = document.getElementById('upcomingClassesListContainer');
    if (!container) return;
    container.innerHTML = '';

    const upcoming = scheduledClasses.filter(c => c.status !== 'completed');
    
    const countBadge = document.getElementById('studentUpcomingClassesCount');
    const statsBadge = document.getElementById('statsUpcomingCount');
    
    if (countBadge) countBadge.textContent = upcoming.length;
    if (statsBadge) statsBadge.textContent = upcoming.length;

    if (upcoming.length === 0) {
      container.innerHTML = `<p style="font-size:13.5px;color:var(--text-muted);text-align:center;padding:20px;" data-i18n="dash_all_caught_up">${window.mahfouzTranslate('dash_all_caught_up')}</p>`;
      return;
    }

    upcoming.forEach(c => {
      const item = document.createElement('div');
      item.className = 'class-item';
      
      let colorClass = 'status-scheduled';
      if (c.status === 'soon') colorClass = 'status-soon';
      if (c.status === 'today') colorClass = 'status-today';

      let actionBtn = `<button class="join-btn classroom-join-action-btn" data-teacher-id="${c.teacherId}" data-teacher-name="${c.teacherName || c.teacher}" data-title="${c.title}" data-class-id="${c.id}">${window.mahfouzTranslate('classroom_join_now')}</button>`;
      if (c.status === 'scheduled') {
        actionBtn = `<button class="join-btn" style="background:#f5f5f4;color:var(--text-mid)" onclick="alert('Class begins on scheduled date!')">${window.mahfouzTranslate('classroom_details')}</button>`;
      }

      item.innerHTML = `
        <div class="class-time-block">
          <div class="class-time">${c.time}</div>
          <div class="class-ampm">${window.mahfouzTranslate(c.ampm)}</div>
        </div>
        <div class="class-avatar" style="background:var(--em-mid)">${c.teacherId}</div>
        <div class="class-info">
          <div class="class-name">${window.mahfouzTranslate(c.title)}</div>
          <div class="class-teacher">${window.mahfouzTranslate(c.teacherName || c.teacher)}</div>
        </div>
        <span class="class-status ${colorClass}">${window.mahfouzTranslate(c.statusText)}</span>
        ${actionBtn}
      `;
      container.appendChild(item);
    });

    this.bindClassroomActions();
  }

  renderStudentClassesTab(scheduledClasses) {
    const container = document.getElementById('fullClassesListContainer');
    if (!container) return;
    container.innerHTML = '';

    if (scheduledClasses.length === 0) {
      container.innerHTML = `<p style="font-size:13.5px;color:var(--text-muted);" data-i18n="dash_all_caught_up">${window.mahfouzTranslate('dash_all_caught_up')}</p>`;
      return;
    }

    scheduledClasses.forEach(c => {
      const item = document.createElement('div');
      item.className = 'class-item';
      
      let colorClass = 'status-scheduled';
      if (c.status === 'soon') colorClass = 'status-soon';
      if (c.status === 'today') colorClass = 'status-today';
      if (c.status === 'completed') colorClass = 'status-completed';

      let actionBtn = `<button class="join-btn classroom-join-action-btn" data-teacher-id="${c.teacherId}" data-teacher-name="${c.teacherName || c.teacher}" data-title="${c.title}" data-class-id="${c.id}">${window.mahfouzTranslate('classroom_join_now')}</button>`;
      if (c.status === 'scheduled') {
        actionBtn = `<button class="join-btn" style="background:#f5f5f4;color:var(--text-mid)" onclick="alert('Details: Class scheduled')">${window.mahfouzTranslate('classroom_details')}</button>`;
      } else if (c.status === 'completed') {
        actionBtn = `<button class="join-btn classroom-review-action-btn" style="background:var(--gold-light);color:#92400e">${window.mahfouzTranslate('classroom_review')}</button>`;
      }

      item.innerHTML = `
        <div class="class-time-block">
          <div class="class-time">${c.time}</div>
          <div class="class-ampm">${window.mahfouzTranslate(c.ampm)}</div>
        </div>
        <div class="class-avatar" style="background:var(--em-mid)">${c.teacherId}</div>
        <div class="class-info">
          <div class="class-name">${window.mahfouzTranslate(c.title)}</div>
          <div class="class-teacher">${window.mahfouzTranslate(c.teacherName || c.teacher)}</div>
        </div>
        <span class="class-status ${colorClass}">${window.mahfouzTranslate(c.statusText)}</span>
        ${actionBtn}
      `;
      container.appendChild(item);
    });

    this.bindClassroomActions();
  }

  renderPortalBrowseTeachers(teachersList) {
    const grid = document.getElementById('portalTeachersGrid');
    if (!grid) return;
    grid.innerHTML = '';

    teachersList.forEach(t => {
      const card = document.createElement('div');
      card.style.background = 'var(--surface)';
      card.style.border = '1px solid var(--border)';
      card.style.borderRadius = '14px';
      card.style.padding = '20px';
      card.style.boxShadow = 'var(--shadow-sm)';
      card.innerHTML = `
        <div style="display:flex; gap:12px; align-items:center; margin-bottom:12px;">
          <div class="class-avatar" style="background:${t.color}">${t.id}</div>
          <div>
            <div style="font-weight:700; font-size:14.5px;">${window.mahfouzTranslate(t.name)}</div>
            <div style="font-size:12px; color:var(--text-muted);">${window.mahfouzTranslate(t.spec)}</div>
          </div>
        </div>
        <div style="font-size:13px; color:var(--text-mid); margin-bottom:14px;">${window.mahfouzTranslate('rating_label')} <strong>4.9★</strong> · ${window.mahfouzTranslate('vetted_scholar')}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-light); padding-top:12px;">
          <div style="font-weight:700;">${t.rate} <span style="font-size:11px; font-weight:400; color:var(--text-muted);">${window.mahfouzTranslate('billing_session_rate')}</span></div>
          <button class="join-btn teacher-schedule-action-btn" data-teacher-name="${t.name}" data-teacher-id="${t.id}" data-spec="${t.spec}">${window.mahfouzTranslate('book_slot_btn')}</button>
        </div>
      `;
      grid.appendChild(card);
    });

    // Add click listeners to book slots
    grid.querySelectorAll('.teacher-schedule-action-btn').forEach(btn => {
      btn.onclick = () => {
        const name = btn.getAttribute('data-teacher-name');
        const id = btn.getAttribute('data-teacher-id');
        const spec = btn.getAttribute('data-spec');
        this.portalDirectScheduleClass(name, id, spec);
      };
    });
  }

  async portalDirectScheduleClass(teacherName, teacherId, spec) {
    const dbService = window.dbService;
    try {
      await dbService.bookNewClass({
        teacherId: teacherId,
        teacherName: teacherName,
        time: '11:00',
        ampm: 'AM',
        title: spec,
        status: 'scheduled',
        statusText: 'May 27',
        studentId: 'yasmine'
      });
      alert(window.mahfouzTranslate('booking_success_alert'));
    } catch (err) {
      console.error("Booking class failed:", err);
    }
  }

  bindClassroomActions() {
    document.querySelectorAll('.classroom-join-action-btn').forEach(btn => {
      btn.onclick = () => {
        const tId = btn.getAttribute('data-teacher-id');
        const tName = btn.getAttribute('data-teacher-name');
        const title = btn.getAttribute('data-title');
        const cId = btn.getAttribute('data-class-id');
        this.app.joinLiveClassroom(tId, tName, title, cId);
      };
    });

    document.querySelectorAll('.classroom-review-action-btn').forEach(btn => {
      btn.onclick = () => {
        const lang = localStorage.getItem('mahfouz_lang') || 'en';
        alert(lang === 'ar' ? 'الرجاء تقييم الشيخ من ٥ نجوم!' : 'Opening review box: Please rate your session out of 5 stars!');
      };
    });
  }

  bindEvents() {
    // Nav controls in calendar widget
    const prevBtn = document.querySelector('.cal-nav button[aria-label="Previous month"]');
    const nextBtn = document.querySelector('.cal-nav button[aria-label="Next month"]');

    if (prevBtn) {
      prevBtn.onclick = () => {
        const lang = localStorage.getItem('mahfouz_lang') || 'en';
        alert(lang === 'ar' ? 'التقويم يظهر الشهر الحالي فقط في وضع المحاكاة.' : 'Calendar widget only displays current month in sandbox mode.');
      };
    }

    if (nextBtn) {
      nextBtn.onclick = () => {
        const lang = localStorage.getItem('mahfouz_lang') || 'en';
        alert(lang === 'ar' ? 'التقويم يظهر الشهر الحالي فقط في وضع المحاكاة.' : 'Calendar widget only displays current month in sandbox mode.');
      };
    }
  }
}

window.Calendar = Calendar;
