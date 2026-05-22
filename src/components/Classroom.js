// src/components/Classroom.js

class Classroom {
  constructor(app) {
    this.app = app;
    this.isMicActive = true;
    this.isCamActive = true;
    this.canvasContext = null;
    this.drawingMode = false;
    this.strokeColor = '#064e3b';
    this.currentActiveLiveClassId = null;
    this.init();
  }

  init() {
    this.bindEvents();
  }

  joinLiveClassroom(teacherId, teacherName, title, classId) {
    const headline = document.getElementById('classroomHeadline');
    const avatar = document.getElementById('classroomTeacherAvatar');
    const label = document.getElementById('classroomTeacherLabel');

    if (headline) headline.textContent = window.mahfouzTranslate(title);
    if (avatar) avatar.textContent = teacherId;
    if (label) {
      label.textContent = `${window.mahfouzTranslate(teacherName)} (${window.mahfouzTranslate('role_scholar')})`;
    }
    
    this.currentActiveLiveClassId = classId;

    const classroomPanel = document.getElementById('liveClassroom');
    if (classroomPanel) classroomPanel.classList.add('active');

    this.setupWhiteboardCanvas();
  }

  async leaveLiveClassroom() {
    const dbService = window.dbService;
    const classroomPanel = document.getElementById('liveClassroom');
    if (classroomPanel) classroomPanel.classList.remove('active');

    this.toggleWhiteboardPanel(false);
    this.toggleQuranSheetsPanel(false);

    if (this.currentActiveLiveClassId) {
      try {
        // Fetch class object to get teacher name
        const classes = this.app.scheduledClasses || [];
        const activeClass = classes.find(c => c.id.toString() === this.currentActiveLiveClassId.toString());
        
        await dbService.updateClassStatus(this.currentActiveLiveClassId, 'completed', 'Completed');
        await dbService.incrementMetric('completedCount', 1);
        await dbService.incrementMetric('hoursCount', 1);

        if (typeof confetti !== 'undefined') {
          confetti({
            particleCount: 200,
            spread: 90,
            origin: { y: 0.6 }
          });
        }

        const teacherName = activeClass ? (activeClass.teacherName || activeClass.teacher) : 'Sheikh Ahmad';
        
        const celTitle = document.getElementById('celebrationTitle');
        const celDesc = document.getElementById('celebrationDesc');
        const celOverlay = document.getElementById('celebrationOverlay');

        if (celTitle) celTitle.textContent = `Lesson Completed!`;
        if (celDesc) {
          celDesc.textContent = `Masha'Allah, Yasmine! Your Quran class with ${teacherName} was completed. Keep up your continuous learning!`;
        }
        if (celOverlay) celOverlay.classList.add('active');

        this.currentActiveLiveClassId = null;
      } catch (err) {
        console.error("Completing class failed:", err);
      }
    }
  }

  toggleMic() {
    this.isMicActive = !this.isMicActive;
    const btn = document.getElementById('classBtnMic');
    const micIcon = document.getElementById('classroomStudentMicIcon');

    if (!btn || !micIcon) return;

    if (!this.isMicActive) {
      btn.classList.add('mute-red');
      btn.innerHTML = '<i class="ti ti-microphone-off" aria-hidden="true"></i>';
      micIcon.className = 'ti ti-microphone-off';
      micIcon.style.color = '#ef4444';
    } else {
      btn.classList.remove('mute-red');
      btn.innerHTML = '<i class="ti ti-microphone" aria-hidden="true"></i>';
      micIcon.className = 'ti ti-microphone';
      micIcon.style.color = 'var(--gold)';
    }
  }

  toggleCam() {
    this.isCamActive = !this.isCamActive;
    const btn = document.getElementById('classBtnVideo');
    const container = document.getElementById('classroomStudentContainer');

    if (!btn || !container) return;

    const simVideo = container.querySelector('.webcam-sim-video');
    if (!simVideo) return;

    if (!this.isCamActive) {
      btn.classList.add('mute-red');
      btn.innerHTML = '<i class="ti ti-video-off" aria-hidden="true"></i>';
      simVideo.style.display = 'none';
    } else {
      btn.classList.remove('mute-red');
      btn.innerHTML = '<i class="ti ti-video" aria-hidden="true"></i>';
      simVideo.style.display = 'flex';
    }
  }

  toggleScreenShare() {
    const btn = document.getElementById('classBtnScreen');
    if (!btn) return;
    btn.classList.toggle('active');
    if (btn.classList.contains('active')) {
      const lang = localStorage.getItem('mahfouz_lang') || 'en';
      alert(lang === 'ar' ? 'مشاركة الشاشة قيد المحاكاة والتجريب حالياً...' : 'Sharing screen simulator active...');
    }
  }

  sendClassroomMessage(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('classroomChatInputField');
    const container = document.getElementById('classroomChatContainer');
    if (!input || !container) return;
    const val = input.value.trim();
    if (!val) return;

    const bubble = document.createElement('div');
    bubble.className = 'class-bubble me';
    bubble.innerHTML = `
      <div class="class-sender-name">Yasmine (Me)</div>
      ${val}
    `;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
    input.value = '';

    setTimeout(() => {
      const reply = document.createElement('div');
      reply.className = 'class-bubble';
      reply.innerHTML = `
        <div class="class-sender-name">Teacher</div>
        Excellent question, Yasmine. Let's highlight this on our whiteboard panel right now.
      `;
      container.appendChild(reply);
      container.scrollTop = container.scrollHeight;
    }, 1500);
  }

  setupWhiteboardCanvas() {
    const canvas = document.getElementById('canvasBoard');
    if (!canvas) return;
    const frame = canvas.parentElement;
    
    canvas.width = frame.clientWidth;
    canvas.height = frame.clientHeight;

    this.canvasContext = canvas.getContext('2d');
    this.canvasContext.lineWidth = 4;
    this.canvasContext.lineCap = 'round';
    this.canvasContext.strokeStyle = this.strokeColor;

    canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
    canvas.addEventListener('mousemove', (e) => this.drawLine(e));
    canvas.addEventListener('mouseup', () => this.stopDrawing());
    canvas.addEventListener('mouseleave', () => this.stopDrawing());
  }

  startDrawing(e) {
    this.drawingMode = true;
    this.canvasContext.beginPath();
    this.canvasContext.moveTo(e.offsetX, e.offsetY);
  }

  drawLine(e) {
    if (!this.drawingMode) return;
    this.canvasContext.lineTo(e.offsetX, e.offsetY);
    this.canvasContext.stroke();
  }

  stopDrawing() {
    this.drawingMode = false;
  }

  selectWhiteboardColor(element, color) {
    document.querySelectorAll('.wb-tool-color').forEach(dot => dot.classList.remove('active'));
    element.classList.add('active');
    this.strokeColor = color;
    if (this.canvasContext) {
      this.canvasContext.strokeStyle = this.strokeColor;
    }
  }

  clearWhiteboard() {
    const canvas = document.getElementById('canvasBoard');
    if (canvas && this.canvasContext) {
      this.canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  toggleWhiteboardPanel(show) {
    const board = document.getElementById('classroomWhiteboard');
    if (!board) return;
    if (show) {
      board.classList.add('active');
      this.setupWhiteboardCanvas();
    } else {
      board.classList.remove('active');
    }
  }

  toggleQuranSheetsPanel(show) {
    const quran = document.getElementById('classroomQuranSheets');
    if (!quran) return;
    if (show) {
      quran.classList.add('active');
    } else {
      quran.classList.remove('active');
    }
  }

  openQuranViewer() {
    this.joinLiveClassroom('AS', 'Sheikh Ahmad', 'Tafseer Workbook Reading', 'c1');
    this.toggleQuranSheetsPanel(true);
  }

  bindEvents() {
    // Leave Classroom button click
    const leaveBtn = document.querySelector('.classroom-end-btn');
    if (leaveBtn) {
      leaveBtn.removeAttribute('onclick');
      leaveBtn.addEventListener('click', () => this.leaveLiveClassroom());
    }

    // Mic, Video, Screen controls
    const micBtn = document.getElementById('classBtnMic');
    if (micBtn) {
      micBtn.removeAttribute('onclick');
      micBtn.addEventListener('click', () => this.toggleMic());
    }

    const camBtn = document.getElementById('classBtnVideo');
    if (camBtn) {
      camBtn.removeAttribute('onclick');
      camBtn.addEventListener('click', () => this.toggleCam());
    }

    const screenBtn = document.getElementById('classBtnScreen');
    if (screenBtn) {
      screenBtn.removeAttribute('onclick');
      screenBtn.addEventListener('click', () => this.toggleScreenShare());
    }

    // Form classroom chats submit
    const chatForm = document.getElementById('classroomChatForm');
    if (chatForm) {
      chatForm.removeAttribute('onsubmit');
      chatForm.addEventListener('submit', (e) => this.sendClassroomMessage(e));
    }

    // Classroom interactive features (wb, quran tabs toggle)
    const wbBtn = document.getElementById('classBtnWhiteboard');
    if (wbBtn) {
      wbBtn.removeAttribute('onclick');
      wbBtn.addEventListener('click', () => {
        const board = document.getElementById('classroomWhiteboard');
        const show = board ? !board.classList.contains('active') : true;
        this.toggleWhiteboardPanel(show);
      });
    }

    const quranBtn = document.getElementById('classBtnQuran');
    if (quranBtn) {
      quranBtn.removeAttribute('onclick');
      quranBtn.addEventListener('click', () => {
        const quran = document.getElementById('classroomQuranSheets');
        const show = quran ? !quran.classList.contains('active') : true;
        this.toggleQuranSheetsPanel(show);
      });
    }

    // Whiteboard clear board trigger
    const clearWbBtn = document.querySelector('#classroomWhiteboard .wb-clear-btn');
    if (clearWbBtn) {
      clearWbBtn.removeAttribute('onclick');
      clearWbBtn.addEventListener('click', () => this.clearWhiteboard());
    }

    // Colors choosing dots
    document.querySelectorAll('.wb-tool-color').forEach(dot => {
      const clickAttr = dot.getAttribute('onclick');
      if (clickAttr) {
        const match = clickAttr.match(/selectWhiteboardColor\(this,\s*'([^']+)'/);
        if (match && match[1]) {
          dot.removeAttribute('onclick');
          dot.addEventListener('click', () => this.selectWhiteboardColor(dot, match[1]));
        }
      }
    });

    // materials workbook open button
    const openWbBtn = document.querySelector('#tab-student-materials button.join-btn');
    if (openWbBtn) {
      openWbBtn.removeAttribute('onclick');
      openWbBtn.addEventListener('click', () => this.openQuranViewer());
    }
  }
}

window.Classroom = Classroom;
