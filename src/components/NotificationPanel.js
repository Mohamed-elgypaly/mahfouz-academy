// src/components/NotificationPanel.js
// ╔════════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — NOTIFICATION PANEL COMPONENT              ║
// ║  Real-time notifications, unread badge, mark as read         ║
// ╚════════════════════════════════════════════════════════════════╝

class NotificationPanel {
  constructor() {
    this.notifications = [];
    this.isOpen = false;
    this.uid = null;
    this._resolveUserId();
    this._injectStyles();
    this._injectHTML();
    this._bindEvents();
    this._loadNotifications();
  }

  _resolveUserId() {
    try {
      const user = JSON.parse(localStorage.getItem('mahfouz_user') || '{}');
      this.uid = user.uid || 'yasmine';
    } catch {
      this.uid = 'yasmine';
    }
  }

  _injectStyles() {
    if (document.getElementById('notif-panel-css')) return;
    const style = document.createElement('style');
    style.id = 'notif-panel-css';
    style.textContent = `
      /* ── Notification Bell Button ── */
      #mahfouz-notif-bell-btn {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1.5px solid var(--border, #e5e7eb);
        background: var(--surface, #fff);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }
      #mahfouz-notif-bell-btn:hover {
        background: var(--em, #064e3b);
        border-color: var(--em);
        color: #fff;
      }
      #mahfouz-notif-bell-btn .notif-bell-icon {
        font-size: 17px;
        line-height: 1;
        transition: color 0.2s;
      }
      #mahfouz-notif-bell-btn:hover .notif-bell-icon { color: #fff; }
      #mahfouz-notif-badge {
        position: absolute;
        top: -3px;
        right: -3px;
        min-width: 17px;
        height: 17px;
        border-radius: 10px;
        background: #ef4444;
        color: #fff;
        font-size: 10px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 4px;
        border: 2px solid var(--surface, #fff);
        display: none;
      }
      /* ── Notification Drawer Panel ── */
      #mahfouz-notif-panel {
        position: fixed;
        top: 0;
        right: -380px;
        width: 360px;
        height: 100vh;
        background: var(--bg, #f9fafb);
        border-left: 1.5px solid var(--border, #e5e7eb);
        box-shadow: -8px 0 32px rgba(0,0,0,0.12);
        z-index: 9999;
        transition: right 0.32s cubic-bezier(0.22,1,0.36,1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      [dir="rtl"] #mahfouz-notif-panel {
        right: auto;
        left: -380px;
        border-left: none;
        border-right: 1.5px solid var(--border, #e5e7eb);
        box-shadow: 8px 0 32px rgba(0,0,0,0.12);
        transition: left 0.32s cubic-bezier(0.22,1,0.36,1);
      }
      #mahfouz-notif-panel.open { right: 0; }
      [dir="rtl"] #mahfouz-notif-panel.open { right: auto; left: 0; }
      #mahfouz-notif-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.25);
        z-index: 9998;
        display: none;
        backdrop-filter: blur(2px);
      }
      #mahfouz-notif-overlay.visible { display: block; }
      .notif-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 20px 14px;
        border-bottom: 1.5px solid var(--border, #e5e7eb);
        background: var(--surface, #fff);
      }
      .notif-panel-title {
        font-size: 15px;
        font-weight: 800;
        color: var(--text, #111);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .notif-panel-title i { color: var(--em, #064e3b); font-size: 18px; }
      .notif-panel-close {
        width: 32px; height: 32px;
        border-radius: 50%;
        border: 1.5px solid var(--border);
        background: none;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        font-size: 18px;
        color: var(--text-muted);
        transition: all 0.2s;
      }
      .notif-panel-close:hover { background: var(--em); color: #fff; border-color: var(--em); }
      .notif-mark-all-btn {
        font-size: 11.5px;
        color: var(--em);
        background: none;
        border: none;
        cursor: pointer;
        font-weight: 600;
        padding: 0;
        text-decoration: underline;
      }
      .notif-list-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px 0;
      }
      .notif-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 20px;
        border-bottom: 1px solid var(--border-light, #f3f4f6);
        cursor: pointer;
        transition: background 0.2s;
        position: relative;
      }
      .notif-item:hover { background: var(--surface, #fff); }
      .notif-item.unread { background: rgba(6,78,59,0.04); }
      .notif-item.unread::before {
        content: '';
        position: absolute;
        top: 50%; left: 8px;
        transform: translateY(-50%);
        width: 6px; height: 6px;
        border-radius: 50%;
        background: var(--em);
      }
      [dir="rtl"] .notif-item.unread::before { left: auto; right: 8px; }
      .notif-icon-wrap {
        width: 38px; height: 38px;
        border-radius: 50%;
        background: var(--gold-light, #fef3c7);
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        font-size: 17px;
        color: var(--gold, #d97706);
      }
      .notif-icon-wrap.type-message { background: rgba(6,78,59,0.1); color: var(--em); }
      .notif-icon-wrap.type-class { background: #eff6ff; color: #3b82f6; }
      .notif-icon-wrap.type-review { background: #fef3c7; color: #d97706; }
      .notif-icon-wrap.type-system { background: #f0fdf4; color: #16a34a; }
      .notif-text-body { flex: 1; min-width: 0; }
      .notif-title { font-size: 13px; font-weight: 700; color: var(--text); margin-bottom: 2px; }
      .notif-desc { font-size: 12px; color: var(--text-muted); line-height: 1.45; white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
      .notif-time { font-size: 10.5px; color: var(--text-muted); margin-top: 4px; }
      .notif-empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 20px;
        color: var(--text-muted);
        gap: 12px;
      }
      .notif-empty-state i { font-size: 42px; opacity: 0.3; }
      .notif-empty-state span { font-size: 13.5px; text-align: center; }
    `;
    document.head.appendChild(style);
  }

  _injectHTML() {
    // Overlay backdrop
    const overlay = document.createElement('div');
    overlay.id = 'mahfouz-notif-overlay';
    overlay.onclick = () => this.close();
    document.body.appendChild(overlay);

    // Panel drawer
    const panel = document.createElement('div');
    panel.id = 'mahfouz-notif-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Notifications');
    panel.innerHTML = `
      <div class="notif-panel-header">
        <div class="notif-panel-title">
          <i class="ti ti-bell"></i>
          <span id="notif-panel-title-text">Notifications</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="notif-mark-all-btn" id="notifMarkAllBtn">Mark all read</button>
          <button class="notif-panel-close" onclick="window.mahfouzNotifications && window.mahfouzNotifications.close()">
            <i class="ti ti-x"></i>
          </button>
        </div>
      </div>
      <div class="notif-list-body" id="notifListBody">
        <div class="notif-empty-state">
          <i class="ti ti-bell-off"></i>
          <span>No notifications yet</span>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    // Inject bell button into header area
    this._injectBellButton();
  }

  _injectBellButton() {
    // Try inserting into the dashboard header actions area
    const headerRight = document.querySelector('.header-right, .topbar-right, .hd-actions, .hd-right');
    if (!headerRight) return;

    const bellWrap = document.createElement('div');
    bellWrap.style.cssText = 'display:flex;align-items:center;';
    bellWrap.innerHTML = `
      <button id="mahfouz-notif-bell-btn" title="Notifications" aria-label="Open Notifications">
        <i class="ti ti-bell notif-bell-icon"></i>
        <span id="mahfouz-notif-badge">0</span>
      </button>
    `;
    // Insert before the first child of headerRight
    headerRight.insertBefore(bellWrap, headerRight.firstChild);

    document.getElementById('mahfouz-notif-bell-btn').onclick = () => this.toggle();
  }

  _bindEvents() {
    window.addEventListener('mahfouzLangChanged', () => this._updatePanelText());
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('#notifMarkAllBtn');
      if (btn) this.markAllRead();
    });
  }

  _updatePanelText() {
    const isAr = localStorage.getItem('mahfouz_lang') === 'ar';
    const titleEl = document.getElementById('notif-panel-title-text');
    const markBtn = document.getElementById('notifMarkAllBtn');
    if (titleEl) titleEl.textContent = isAr ? 'الإشعارات' : 'Notifications';
    if (markBtn) markBtn.textContent = isAr ? 'تحديد الكل كمقروء' : 'Mark all read';
  }

  async _loadNotifications() {
    const dbService = window.dbService;
    if (dbService && typeof dbService.getNotifications === 'function') {
      try {
        const notifs = await dbService.getNotifications(this.uid);
        this.notifications = notifs || [];
      } catch {
        this.notifications = this._getDefaultNotifications();
      }
    } else {
      this.notifications = this._getDefaultNotifications();
    }
    this._render();
    this._updateBadge();
  }

  _getDefaultNotifications() {
    const stored = JSON.parse(localStorage.getItem(`mahfouz_notifs_${this.uid}`) || '[]');
    if (stored.length > 0) return stored;

    // Default seed notifications
    const defaults = [
      {
        id: 'n1', type: 'class', icon: 'ti-calendar',
        titleEn: 'Class Reminder', titleAr: 'تذكير بالحصة',
        descEn: 'Your Tajweed session with Sheikh Ahmad starts in 30 mins',
        descAr: 'حصة التجويد مع الشيخ أحمد تبدأ خلال ٣٠ دقيقة',
        time: '10 min ago', read: false
      },
      {
        id: 'n2', type: 'message', icon: 'ti-message',
        titleEn: 'New Message', titleAr: 'رسالة جديدة',
        descEn: 'Sheikh Ahmad: Please review the Makhraj chart...',
        descAr: 'الشيخ أحمد: يرجى مراجعة جدول مخارج الحروف...',
        time: '1 hour ago', read: false
      },
      {
        id: 'n3', type: 'review', icon: 'ti-star',
        titleEn: 'Rate Your Last Session', titleAr: 'قيّم حصتك الأخيرة',
        descEn: 'How was your session with Ustadha Fatima? Leave a review!',
        descAr: 'كيف كانت حصتك مع الأستاذة فاطمة؟ شاركنا رأيك!',
        time: 'Yesterday', read: true
      },
      {
        id: 'n4', type: 'system', icon: 'ti-check',
        titleEn: 'Surah Memorized! 🎉', titleAr: '🎉 تم حفظ السورة!',
        descEn: 'You have memorized Al-Ikhlas. Keep up the amazing work!',
        descAr: 'تهانينا! لقد أتممت حفظ سورة الإخلاص. واصل التقدم!',
        time: '2 days ago', read: true
      }
    ];

    localStorage.setItem(`mahfouz_notifs_${this.uid}`, JSON.stringify(defaults));
    return defaults;
  }

  _render() {
    const body = document.getElementById('notifListBody');
    if (!body) return;

    const isAr = localStorage.getItem('mahfouz_lang') === 'ar';

    if (!this.notifications || this.notifications.length === 0) {
      body.innerHTML = `
        <div class="notif-empty-state">
          <i class="ti ti-bell-off"></i>
          <span>${isAr ? 'لا توجد إشعارات بعد' : 'No notifications yet'}</span>
        </div>`;
      return;
    }

    body.innerHTML = '';
    this.notifications.forEach(n => {
      const item = document.createElement('div');
      item.className = `notif-item ${n.read ? '' : 'unread'}`;
      item.dataset.id = n.id;

      const title = isAr ? (n.titleAr || n.titleEn) : (n.titleEn || n.titleAr);
      const desc = isAr ? (n.descAr || n.descEn) : (n.descEn || n.descAr);

      item.innerHTML = `
        <div class="notif-icon-wrap type-${n.type || 'system'}">
          <i class="ti ${n.icon || 'ti-bell'}"></i>
        </div>
        <div class="notif-text-body">
          <div class="notif-title">${title}</div>
          <div class="notif-desc" title="${desc}">${desc}</div>
          <div class="notif-time">${n.time || ''}</div>
        </div>
      `;

      item.onclick = () => this._onClickNotif(n.id);
      body.appendChild(item);
    });
  }

  _updateBadge() {
    const badge = document.getElementById('mahfouz-notif-badge');
    if (!badge) return;
    const count = this.notifications.filter(n => !n.read).length;
    badge.textContent = count > 9 ? '9+' : count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  async _onClickNotif(id) {
    const n = this.notifications.find(x => x.id === id);
    if (n && !n.read) {
      n.read = true;
      // Persist mark-read
      localStorage.setItem(`mahfouz_notifs_${this.uid}`, JSON.stringify(this.notifications));
      const dbService = window.dbService;
      if (dbService && typeof dbService.markNotifRead === 'function') {
        try { await dbService.markNotifRead(this.uid, id); } catch {}
      }
      this._render();
      this._updateBadge();
    }
  }

  async markAllRead() {
    this.notifications.forEach(n => n.read = true);
    localStorage.setItem(`mahfouz_notifs_${this.uid}`, JSON.stringify(this.notifications));
    this._render();
    this._updateBadge();
  }

  push(notifData) {
    const id = 'n_' + Date.now();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newNotif = { id, read: false, time, ...notifData };
    this.notifications.unshift(newNotif);
    localStorage.setItem(`mahfouz_notifs_${this.uid}`, JSON.stringify(this.notifications));
    this._render();
    this._updateBadge();
    this._playBellAnimation();
  }

  _playBellAnimation() {
    const btn = document.getElementById('mahfouz-notif-bell-btn');
    if (!btn) return;
    btn.style.animation = 'none';
    btn.style.transform = 'scale(1.2)';
    setTimeout(() => { btn.style.transform = ''; }, 200);
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  open() {
    this.isOpen = true;
    document.getElementById('mahfouz-notif-panel')?.classList.add('open');
    document.getElementById('mahfouz-notif-overlay')?.classList.add('visible');
    this._updatePanelText();
  }

  close() {
    this.isOpen = false;
    document.getElementById('mahfouz-notif-panel')?.classList.remove('open');
    document.getElementById('mahfouz-notif-overlay')?.classList.remove('visible');
  }
}

// Auto-init after DOM ready
window.addEventListener('DOMContentLoaded', () => {
  window.mahfouzNotifications = new NotificationPanel();
});
