// src/landing.js

let selectedDayNum = 22;
let selectedTimeSlot = '10:00 AM (EST)';
let isPlaying = false;
let isMuted = false;
let playInterval = null;
let currentSeconds = 12;
const totalSeconds = 150; // 2:30

// --- 1. TEACHER FILTERING LOGIC ---
function filterTeachers() {
  const searchVal = document.getElementById('searchInput').value.toLowerCase().trim();
  const specialtyVal = document.getElementById('specialtySelect').value;
  const cards = document.querySelectorAll('.teacher-card');
  let visibleCount = 0;

  cards.forEach(card => {
    const name = card.getAttribute('data-name').toLowerCase();
    const specialty = card.getAttribute('data-specialty');
    const tags = card.getAttribute('data-tags').toLowerCase();
    
    const matchesSearch = !searchVal || name.includes(searchVal) || tags.includes(searchVal);
    const matchesSpecialty = !specialtyVal || specialty === specialtyVal;

    if (matchesSearch && matchesSpecialty) {
      card.style.display = 'flex';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  const empty = document.getElementById('emptySearch');
  if (empty) {
    empty.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

// --- 2. MODAL BASIC CONTROLS ---
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('active');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('active');
}

// --- 3. AUTH MODAL ROLE SELECTION & GOOGLE SIGN IN ---
function openAuthModal(defaultRole = 'student') {
  setAuthRole(defaultRole);
  openModal('authModal');
}

function setAuthRole(role) {
  const roleInput = document.getElementById('authRole');
  if (roleInput) roleInput.value = role;
  
  // Update Tab Styles
  document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
  const activeTab = document.getElementById(`tab-${role}`);
  if (activeTab) activeTab.classList.add('active');

  const emailInput = document.getElementById('authEmail');
  const hint = document.getElementById('authHint');

  if (emailInput && hint) {
    const t = window.mahfouzI18n ? window.mahfouzI18n.currentLanguage : 'en';
    const isAr = t === 'ar';

    const hintRole = {
      student: isAr ? 'بوابة الطالب'         : 'Student Portal',
      teacher: isAr ? 'بوابة المعلم'          : 'Teacher Portal',
      admin:   isAr ? 'لوحة تحكم المدير'      : 'Administrator Dashboard'
    };
    const hintSuffix = isAr ? 'كلمة المرور مُعبَّأة مسبقاً.' : 'Password is pre-filled.';

    if (role === 'student') {
      emailInput.value = 'yasmine@mahfouz.edu';
    } else if (role === 'teacher') {
      emailInput.value = 'ahmad@mahfouz.edu';
    } else if (role === 'admin') {
      emailInput.value = 'admin@mahfouz.edu';
    }

    hint.innerHTML = `<i class="ti ti-info-circle" style="vertical-align:-2px;margin-${isAr ? 'left' : 'right'}:4px;" aria-hidden="true"></i> ${isAr ? 'الدور: ' : 'Role: '}<strong>${hintRole[role] || hintRole.student}</strong>. ${hintSuffix}`;
  }
}


async function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  const roleInput = document.getElementById('authRole');
  const role = roleInput ? roleInput.value : 'student';
  const emailInput = document.getElementById('authEmail');
  const email = emailInput ? emailInput.value.trim() : `${role}@mahfouz.edu`;
  const passInput = document.getElementById('authPassword');
  let password = passInput ? passInput.value : 'Mahfouz123!';
  if (password.includes('•') || password.trim() === '') {
    password = 'Mahfouz123!';
  }
  const btn = document.getElementById('authSubmitBtn');
  
  const isAr = (window.mahfouzI18n ? window.mahfouzI18n.currentLanguage : 'en') === 'ar';

  if (btn) {
    btn.innerHTML = `<i class="ti ti-loader" style="animation: spin 1s infinite linear; margin-${isAr ? 'left' : 'right'}: 6px;"></i> ${isAr ? 'جاري الاتصال الآمن...' : 'Securely Connecting...'}`;
    btn.disabled = true;
  }

  try {
    const authService = window.authService;
    if (authService) {
      await authService.handleEmailSignIn(email, password, role);
    }
    
    setTimeout(() => {
      redirectToDashboard(role);
    }, 800);
  } catch (err) {
    console.error("🔴 Authentication failed:", err);
    if (btn) {
      btn.innerHTML = isAr ? 'فشل الاتصال! حاول مجدداً' : 'Connection Failed! Try Again';
      btn.disabled = false;
    }
  }
}

function redirectToDashboard(role) {
  if (role === 'teacher') {
    window.location.href = 'mahfouz_teacher_dashboard.html';
  } else if (role === 'admin') {
    window.location.href = 'mahfouz_admin_dashboard.html';
  } else {
    window.location.href = 'mahfouz_student_dashboard.html';
  }
}

async function handleGoogleSignIn() {
  const roleInput = document.getElementById('authRole');
  const role = roleInput ? roleInput.value : 'student';
  const authService = window.authService;
  
  try {
    const user = await authService.handleGoogleSignIn(role);
    if (user) {
      closeModal('authModal');
      redirectToDashboard(role);
    }
  } catch (err) {
    console.error("Google Sign-In failed:", err);
  }
}

// --- 4. BOOKING SLOTS LOGIC ---
function openBookingModal(avatar, name, spec, rate) {
  const avEl = document.getElementById('bookTeacherAvatar');
  const nameEl = document.getElementById('bookTeacherName');
  const specEl = document.getElementById('bookTeacherSpec');
  const rateEl = document.getElementById('bookTeacherRate');

  if (avEl) avEl.textContent = avatar;
  if (nameEl) nameEl.textContent = window.mahfouzTranslate ? window.mahfouzTranslate(name) : name;
  if (specEl) specEl.textContent = window.mahfouzTranslate ? window.mahfouzTranslate(spec) : spec;
  if (rateEl) rateEl.textContent = rate;
  
  const formBody = document.getElementById('bookingFormBody');
  const successBody = document.getElementById('bookingSuccessBody');

  if (formBody) formBody.style.display = 'block';
  if (successBody) successBody.style.display = 'none';

  openModal('bookingModal');
}

function selectDay(element, dayNum) {
  document.querySelectorAll('.book-day-card').forEach(card => card.classList.remove('active'));
  element.classList.add('active');
  selectedDayNum = dayNum;
}

function selectSlot(element) {
  document.querySelectorAll('.book-slot').forEach(slot => slot.classList.remove('active'));
  element.classList.add('active');
  selectedTimeSlot = element.textContent.trim();
}

function submitClassBooking() {
  const nameEl = document.getElementById('bookTeacherName');
  const teacherName = nameEl ? nameEl.textContent : 'Sheikh Ahmad';
  
  const formBody = document.getElementById('bookingFormBody');
  const successBody = document.getElementById('bookingSuccessBody');
  
  const existingClasses = JSON.parse(localStorage.getItem('mahfouz_booked_classes') || '[]');
  existingClasses.push({
    teacher: teacherName,
    day: selectedDayNum,
    time: selectedTimeSlot,
    title: 'Quran Study Session'
  });
  localStorage.setItem('mahfouz_booked_classes', JSON.stringify(existingClasses));

  if (formBody) formBody.style.display = 'none';
  if (successBody) successBody.style.display = 'block';
}

// --- 5. DEMO VIDEO LOGIC (DYNAMIC PLAYBACK SIMULATION) ---
function openDemoModal() {
  openModal('demoModal');
  resetDemoPlayback();
}

function closeDemoModal() {
  closeModal('demoModal');
  stopDemoInterval();
}

function toggleDemoPlayback() {
  const playIcon = document.getElementById('playBtnIcon');
  const overlayIcon = document.getElementById('overlayPlayIcon');
  const overlayBtn = document.getElementById('videoOverlayPlay');
  const waveLines = document.querySelectorAll('.wave-line');

  if (!isPlaying) {
    isPlaying = true;
    if (playIcon) playIcon.className = 'ti ti-player-pause';
    if (overlayIcon) overlayIcon.className = 'ti ti-player-pause';
    if (overlayBtn) {
      overlayBtn.style.opacity = '0';
      setTimeout(() => overlayBtn.style.visibility = 'hidden', 300);
    }

    waveLines.forEach(line => line.style.animationPlayState = 'running');

    playInterval = setInterval(() => {
      currentSeconds++;
      if (currentSeconds >= totalSeconds) {
        resetDemoPlayback();
      } else {
        updateProgressBar();
      }
    }, 1000);
  } else {
    isPlaying = false;
    if (playIcon) playIcon.className = 'ti ti-player-play';
    if (overlayIcon) overlayIcon.className = 'ti ti-player-play';
    if (overlayBtn) {
      overlayBtn.style.visibility = 'visible';
      overlayBtn.style.opacity = '1';
    }

    waveLines.forEach(line => line.style.animationPlayState = 'paused');
    stopDemoInterval();
  }
}

function stopDemoInterval() {
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
}

function resetDemoPlayback() {
  isPlaying = false;
  currentSeconds = 0;
  stopDemoInterval();
  updateProgressBar();
  
  const playIcon = document.getElementById('playBtnIcon');
  const overlayIcon = document.getElementById('overlayPlayIcon');
  const overlayBtn = document.getElementById('videoOverlayPlay');
  const waveLines = document.querySelectorAll('.wave-line');

  if (playIcon) playIcon.className = 'ti ti-player-play';
  if (overlayIcon) overlayIcon.className = 'ti ti-player-play';
  if (overlayBtn) {
    overlayBtn.style.visibility = 'visible';
    overlayBtn.style.opacity = '1';
  }
  
  waveLines.forEach(line => line.style.animationPlayState = 'paused');
}

function updateProgressBar() {
  const fill = document.getElementById('videoProgressBar');
  const timer = document.getElementById('videoCurrentTime');

  const percent = (currentSeconds / totalSeconds) * 100;
  if (fill) fill.style.width = `${percent}%`;
  
  const mins = Math.floor(currentSeconds / 60);
  const secs = currentSeconds % 60;
  const formattedSecs = secs < 10 ? '0' + secs : secs;
  if (timer) timer.textContent = `${mins}:${formattedSecs}`;
}

function seekVideo(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const percent = clickX / rect.width;
  currentSeconds = Math.floor(percent * totalSeconds);
  updateProgressBar();
}

function toggleMuteVideo() {
  const volIcon = document.getElementById('volumeBtnIcon');
  if (!isMuted) {
    isMuted = true;
    if (volIcon) volIcon.className = 'ti ti-volume-3';
  } else {
    isMuted = false;
    if (volIcon) volIcon.className = 'ti ti-volume';
  }
}

// Bind to window for landing page clicks
window.filterTeachers = filterTeachers;
window.openModal = openModal;
window.closeModal = closeModal;
window.openAuthModal = openAuthModal;
window.setAuthRole = setAuthRole;
window.handleAuthSubmit = handleAuthSubmit;
window.redirectToDashboard = redirectToDashboard;
window.handleGoogleSignIn = handleGoogleSignIn;
window.openBookingModal = openBookingModal;
window.selectDay = selectDay;
window.selectSlot = selectSlot;
window.submitClassBooking = submitClassBooking;
window.openDemoModal = openDemoModal;
window.closeDemoModal = closeDemoModal;
window.toggleDemoPlayback = toggleDemoPlayback;
window.seekVideo = seekVideo;
window.toggleMuteVideo = toggleMuteVideo;

window.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('mahfouzLangChanged', () => {
    const roleInput = document.getElementById('authRole');
    if (roleInput) {
      setAuthRole(roleInput.value);
    }
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) {
        closeModal(this.id);
        if (this.id === 'demoModal') {
          stopDemoInterval();
        }
      }
    });
  });

  // Bind booking clicks
  document.querySelectorAll('.teacher-card .join-btn').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.teacher-card');
      const av = card.querySelector('.class-avatar').textContent;
      const name = card.querySelector('h3').textContent;
      const spec = card.querySelector('.teacher-spec').textContent;
      const rate = card.querySelector('.teacher-price strong').textContent;
      openBookingModal(av, name, spec, rate);
    };
  });

  // Bind auth modal triggers
  const signinBtn = document.querySelector('.nav-btn-outline');
  if (signinBtn) {
    signinBtn.removeAttribute('onclick');
    signinBtn.onclick = () => openAuthModal('student');
  }

  const getStartedBtn = document.querySelector('.hero-btn');
  if (getStartedBtn) {
    getStartedBtn.removeAttribute('onclick');
    getStartedBtn.onclick = () => openAuthModal('student');
  }

  const footerCtaBtn = document.querySelector('.cta-btn');
  if (footerCtaBtn) {
    footerCtaBtn.removeAttribute('onclick');
    footerCtaBtn.onclick = () => openAuthModal('student');
  }

  // Bind google sign in button
  const googleBtn = document.getElementById('googleSignInBtn');
  if (googleBtn) {
    googleBtn.onclick = () => handleGoogleSignIn();
  }
});
