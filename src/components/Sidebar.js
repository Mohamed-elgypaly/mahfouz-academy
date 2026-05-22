// src/components/Sidebar.js

class Sidebar {
  constructor(app) {
    this.app = app;
    this.init();
  }

  init() {
    this.renderUserProfile();
    this.bindEvents();
  }

  renderUserProfile() {
    const authService = window.authService;
    const user = authService.getCurrentUser();
    const role = authService.getCurrentRole();

    const nameEl = document.getElementById('portalUserName');
    const avatarEl = document.getElementById('portalUserAvatar');
    const roleEl = document.getElementById('portalUserRole');

    if (!nameEl || !avatarEl || !roleEl) return;

    if (user) {
      nameEl.textContent = window.mahfouzTranslate(user.displayName);
      if (user.photoURL) {
        avatarEl.innerHTML = `<img src="${user.photoURL}" alt="Google Avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;" />`;
        avatarEl.style.background = 'transparent';
      } else {
        avatarEl.textContent = window.mahfouzTranslate(user.initials || 'GA');
        avatarEl.style.background = role === 'student' ? 'rgba(217,119,6,0.25)' : (role === 'teacher' ? '#065f46' : '#1e293b');
        avatarEl.style.color = role === 'student' ? '#fcd34d' : '#fff';
      }
    } else {
      // Hardcoded defaults fallback
      if (role === 'student') {
        nameEl.textContent = window.mahfouzTranslate('Yasmine Al-Rashid');
        avatarEl.textContent = window.mahfouzTranslate('YA');
        avatarEl.style.background = 'rgba(217,119,6,0.25)';
        avatarEl.style.color = '#fcd34d';
      } else if (role === 'teacher') {
        nameEl.textContent = window.mahfouzTranslate('Sheikh Ahmad Siddiqui');
        avatarEl.textContent = window.mahfouzTranslate('AS');
        avatarEl.style.background = '#065f46';
        avatarEl.style.color = '#fff';
      } else {
        nameEl.textContent = window.mahfouzTranslate('Academy Admin');
        avatarEl.textContent = window.mahfouzTranslate('AD');
        avatarEl.style.background = '#1e293b';
        avatarEl.style.color = '#fff';
      }
    }

    roleEl.textContent = window.mahfouzTranslate(
      role === 'student' ? 'Student' : (role === 'teacher' ? 'Scholar' : 'Administrator')
    );
  }

  setupRolePortal(role, preserveTab = null) {
    const authService = window.authService;
    authService.setRole(role);
    this.renderUserProfile();

    // Toggle navigation sidebars
    const studentNav = document.getElementById('nav-student-portal');
    const teacherNav = document.getElementById('nav-teacher-portal');
    const adminNav = document.getElementById('nav-admin-portal');

    if (studentNav) studentNav.style.display = 'none';
    if (teacherNav) teacherNav.style.display = 'none';
    if (adminNav) adminNav.style.display = 'none';

    // Toggle role containers
    const studentCont = document.getElementById('role-student-container');
    const teacherCont = document.getElementById('role-teacher-container');
    const adminCont = document.getElementById('role-admin-container');

    if (studentCont) studentCont.classList.remove('active');
    if (teacherCont) teacherCont.classList.remove('active');
    if (adminCont) adminCont.classList.remove('active');

    const defaultTab = role === 'student' ? 'dashboard' : (role === 'teacher' ? 'teacher-dashboard' : 'admin-dashboard');
    const targetTab = preserveTab || defaultTab;

    if (role === 'student') {
      if (studentNav) studentNav.style.display = 'block';
      if (studentCont) studentCont.classList.add('active');
      const sidebarItem = Array.from(document.querySelectorAll('#nav-student-portal .sb-item')).find(item => {
        return item.dataset.tabName === targetTab;
      }) || document.querySelector('#nav-student-portal .sb-item');
      this.app.switchPortalTab(targetTab, sidebarItem);
    } else if (role === 'teacher') {
      if (teacherNav) teacherNav.style.display = 'block';
      if (teacherCont) teacherCont.classList.add('active');
      const sidebarItem = Array.from(document.querySelectorAll('#nav-teacher-portal .sb-item')).find(item => {
        return item.dataset.tabName === targetTab;
      }) || document.querySelector('#nav-teacher-portal .sb-item');
      this.app.switchPortalTab(targetTab, sidebarItem);
    } else if (role === 'admin') {
      if (adminNav) adminNav.style.display = 'block';
      if (adminCont) adminCont.classList.add('active');
      const sidebarItem = Array.from(document.querySelectorAll('#nav-admin-portal .sb-item')).find(item => {
        return item.dataset.tabName === targetTab;
      }) || document.querySelector('#nav-admin-portal .sb-item');
      this.app.switchPortalTab(targetTab, sidebarItem);
    }
  }

  bindEvents() {
    // Override default inline onclick events
    document.querySelectorAll('.sb-item').forEach(item => {
      const clickAttr = item.getAttribute('onclick');
      if (clickAttr && clickAttr.includes('switchPortalTab')) {
        const match = clickAttr.match(/switchPortalTab\('([^']+)'/);
        if (match && match[1]) {
          item.dataset.tabName = match[1]; // Store tabName on dataset before removing the attribute
          item.removeAttribute('onclick');
          item.addEventListener('click', () => {
            this.app.switchPortalTab(match[1], item);
          });
        }
      }
    });

    // Handle sign out button
    const signoutBtn = document.querySelector('.sb-bottom a.sb-item');
    if (signoutBtn) {
      signoutBtn.removeAttribute('href');
      signoutBtn.style.cursor = 'pointer';
      signoutBtn.addEventListener('click', async (e) => {
        const authService = window.authService;
        e.preventDefault();
        await authService.logout();
        window.location.href = 'mahfouz_academy_landing.html';
      });
    }
  }
}

window.Sidebar = Sidebar;
