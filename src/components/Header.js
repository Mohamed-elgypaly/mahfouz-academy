// src/components/Header.js

class Header {
  constructor(app) {
    this.app = app;
    this.notifications = this._defaultNotifications();
    this.drawerOpen = false;
    this._drawerEl = null;
    this._backdropEl = null;
    this.init();
  }

  _defaultNotifications() {
    const isAr = () => (localStorage.getItem('mahfouz_lang') || 'en') === 'ar';
    return [
      {
        id: 'n1',
        icon: 'ti-calendar-event',
        iconClass: 'green',
        titleEn: 'Tajweed class in 2 hours',
        titleAr: 'حصة التجويد بعد ساعتين',
        descEn:  'Your session with Sheikh Ahmad starts at 10:00 AM.',
        descAr:  'حصتك مع الشيخ أحمد تبدأ الساعة العاشرة صباحاً.',
        time:    '09:00 AM',
        unread:  true,
      },
      {
        id: 'n2',
        icon: 'ti-message-circle',
        iconClass: 'blue',
        titleEn: 'New message from Sheikh Ahmad',
        titleAr: 'رسالة جديدة من الشيخ أحمد',
        descEn:  'Please review the Makhraj chart before our session today…',
        descAr:  'يرجى مراجعة جدول مخارج الحروف قبل حصتنا اليوم...',
        time:    '09:14 AM',
        unread:  true,
      },
      {
        id: 'n3',
        icon: 'ti-award',
        iconClass: 'gold',
        titleEn: 'Milestone reached — 5 Surahs memorized!',
        titleAr: 'إنجاز جديد — حفظت ٥ سور!',
        descEn:  'Masha\'Allah! Keep up your amazing daily streak.',
        descAr:  'ما شاء الله! واصل تقدمك المبارك في الحفظ اليومي.',
        time:    'Yesterday',
        unread:  false,
      },
      {
        id: 'n4',
        icon: 'ti-credit-card',
        iconClass: 'green',
        titleEn: 'Invoice paid successfully',
        titleAr: 'تم دفع الفاتورة بنجاح',
        descEn:  'Payment of $18 confirmed for Tajweed session.',
        descAr:  'تم تأكيد دفع ١٨$ لحصة التجويد.',
        time:    'May 20',
        unread:  false,
      },
    ];
  }

  get _unreadCount() {
    return this.notifications.filter(n => n.unread).length;
  }

  init() {
    this._buildDrawer();
    this.bindEvents();
  }

  _buildDrawer() {
    // Avoid duplicates
    if (document.getElementById('notifDrawer')) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'notif-backdrop';
    backdrop.id = 'notifBackdrop';
    backdrop.addEventListener('click', () => this.closeDrawer());

    const drawer = document.createElement('div');
    drawer.className = 'notif-drawer';
    drawer.id = 'notifDrawer';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    this._drawerEl = drawer;
    this._backdropEl = backdrop;

    this._renderDrawerContent();

    // Re-render if language changes
    window.addEventListener('mahfouzLangChanged', () => {
      this._renderDrawerContent();
    });
  }

  _renderDrawerContent() {
    if (!this._drawerEl) return;
    const isAr = (localStorage.getItem('mahfouz_lang') || 'en') === 'ar';

    const titleLabel   = isAr ? 'التنبيهات' : 'Notifications';
    const markAllLabel = isAr ? 'تعليم الكل كمقروء' : 'Mark all as read';
    const unread = this._unreadCount;

    const itemsHtml = this.notifications.length === 0
      ? `<div class="notif-empty">
           <i class="ti ti-bell-off"></i>
           <p>${isAr ? 'لا توجد تنبيهات حالياً.' : 'No notifications right now.'}</p>
         </div>`
      : this.notifications.map(n => `
          <div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.id}">
            <div class="notif-icon ${n.iconClass}">
              <i class="ti ${n.icon}"></i>
            </div>
            <div class="notif-content">
              <div class="notif-title">${isAr ? n.titleAr : n.titleEn}</div>
              <div class="notif-desc">${isAr ? n.descAr : n.descEn}</div>
            </div>
            <div class="notif-time">${n.time}</div>
          </div>
        `).join('');

    this._drawerEl.innerHTML = `
      <div class="notif-drawer-header">
        <div class="notif-drawer-title">
          <i class="ti ti-bell"></i>
          ${titleLabel}
          ${unread > 0 ? `<span class="notif-unread-badge">${unread}</span>` : ''}
        </div>
        <button class="notif-drawer-close" id="notifDrawerClose" aria-label="Close">
          <i class="ti ti-x"></i>
        </button>
      </div>
      <div class="notif-drawer-body">${itemsHtml}</div>
      ${this.notifications.length > 0 ? `
        <div class="notif-drawer-footer">
          <button class="notif-mark-all-btn" id="notifMarkAll">${markAllLabel}</button>
        </div>` : ''}
    `;

    // Close button
    const closeBtn = this._drawerEl.querySelector('#notifDrawerClose');
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeDrawer());

    // Mark all read
    const markAllBtn = this._drawerEl.querySelector('#notifMarkAll');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', () => {
        this.notifications.forEach(n => { n.unread = false; });
        this._renderDrawerContent();
        this._updateBellDot();
      });
    }

    // Click on item marks it read
    this._drawerEl.querySelectorAll('.notif-item').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.notifId;
        const notif = this.notifications.find(n => n.id === id);
        if (notif) notif.unread = false;
        el.classList.remove('unread');
        this._renderDrawerContent();
        this._updateBellDot();
      });
    });
  }

  _updateBellDot() {
    const dot = document.querySelector('.notif-dot');
    if (dot) {
      dot.style.display = this._unreadCount > 0 ? '' : 'none';
    }
  }

  openDrawer() {
    if (!this._drawerEl) return;
    this._renderDrawerContent();
    this._drawerEl.classList.add('open');
    this._backdropEl.classList.add('open');
    this.drawerOpen = true;
  }

  closeDrawer() {
    if (!this._drawerEl) return;
    this._drawerEl.classList.remove('open');
    this._backdropEl.classList.remove('open');
    this.drawerOpen = false;
  }

  updateTitle(titleKey) {
    const titles = {
      'dashboard':        'My Dashboard',
      'classes':          'My Classes Scheduler',
      'teachers':         'Marketplace Certified Teachers',
      'messages':         'Direct Message Inbox',
      'progress':         'Learning Progress Tracking',
      'materials':        'Class Workbooks & Materials',
      'billing':          'Invoices & Billing',
      'settings':         'Account Portal Settings',
      'teacher-dashboard':'Teacher Dashboard Control',
      'teacher-schedule': 'Availability Schedule Calendar',
      'admin-dashboard':  'Academy Platform Analytics',
      'admin-users':      'Marketplace Users Moderation',
      'admin-reviews':    'Scholastic Review Feed Moderation'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) {
      const displayTitle = window.mahfouzTranslate(titles[titleKey]) || titles[titleKey] || 'Mahfouz Portal';
      titleEl.textContent = displayTitle;
    }
  }

  bindEvents() {
    // Search
    const searchBtn = document.querySelector('.topbar-search');
    if (searchBtn) {
      searchBtn.style.cursor = 'pointer';
      searchBtn.onclick = () => {
        const lang = localStorage.getItem('mahfouz_lang') || 'en';
        // TODO: replace with real search panel
        const msg = lang === 'ar'
          ? 'البحث غير متاح في لوحة العرض التجريبية حالياً.'
          : 'Search functionality is currently in sandbox simulator mode.';
        this._showToast(msg, 'ti-search');
      };
    }

    // Bell — open notification drawer
    const bellBtn = document.querySelector('.topbar-icon-btn[aria-label="Notifications"]');
    if (bellBtn) {
      bellBtn.removeAttribute('onclick');
      bellBtn.addEventListener('click', () => this.openDrawer());
    }

    // Settings icon
    const settingsBtn = document.querySelector('.topbar-icon-btn[aria-label="Settings"]');
    if (settingsBtn) {
      settingsBtn.removeAttribute('onclick');
      settingsBtn.addEventListener('click', () => {
        const lastSbItem = document.querySelector('.sb-item:last-child');
        this.app.switchPortalTab('settings', lastSbItem);
      });
    }
  }

  /** Tiny non-blocking toast for simple info messages */
  _showToast(msg, icon = 'ti-info-circle') {
    const existing = document.getElementById('mahfouz-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'mahfouz-toast';
    const isAr = (localStorage.getItem('mahfouz_lang') || 'en') === 'ar';
    toast.style.cssText = `
      position:fixed; bottom:80px; ${isAr ? 'left' : 'right'}:20px;
      background:var(--surface,#fff); border:1px solid var(--border,#e7e5e4);
      border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,0.12);
      padding:12px 16px; font-size:13px; color:var(--text,#1c1917);
      display:flex; align-items:center; gap:10px;
      z-index:99999; animation:toastIn 0.3s ease;
      max-width:320px; direction:${isAr ? 'rtl' : 'ltr'};
    `;
    toast.innerHTML = `<i class="ti ${icon}" style="font-size:16px;color:var(--gold,#d97706);flex-shrink:0;"></i><span>${msg}</span>`;

    // keyframes
    if (!document.getElementById('toastKeyframes')) {
      const style = document.createElement('style');
      style.id = 'toastKeyframes';
      style.textContent = '@keyframes toastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}';
      document.head.appendChild(style);
    }

    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }
}

window.Header = Header;
