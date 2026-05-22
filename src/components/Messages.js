// src/components/Messages.js
// ╔════════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — MESSAGES COMPONENT (Fully Fixed)          ║
// ║  Works with both student & teacher dashboard HTML IDs        ║
// ╚════════════════════════════════════════════════════════════════╝

class Messages {
  constructor(app) {
    this.app = app;
    this.activeChatThreadId = 'AS';
    this.activeMessagesListener = null;
    this.chatThreads = [];
    this.isTypingShown = false;
    this._injectTypingCSS();
    this.init();
  }

  init() {
    this.bindEvents();
  }

  // ── Helper: Resolve the correct DOM IDs depending on which portal page ──
  _ids() {
    // Student dashboard uses: chatThreadsContainer, chatWindowMessageScroller,
    //   chatWindowHeaderAvatar, chatWindowHeaderName, chatWindowHeaderStatus,
    //   chatWindowMessageInputField, chatMessageInputFieldText, miniMessagesContainer
    // Teacher/Admin use the same IDs (general tab)
    return {
      sidebarThreads: document.getElementById('chatSidebarThreadsContainer') ||
                      document.getElementById('chatThreadsContainer'),
      messagesPanel:  document.getElementById('chatMessagesPanel') ||
                      document.getElementById('chatWindowMessageScroller'),
      activeAvatar:   document.getElementById('chatActiveAvatar') ||
                      document.getElementById('chatWindowHeaderAvatar'),
      activeName:     document.getElementById('chatActiveName') ||
                      document.getElementById('chatWindowHeaderName'),
      activeStatus:   document.getElementById('chatActiveStatus') ||
                      document.getElementById('chatWindowHeaderStatus'),
      sendForm:       document.getElementById('chatSendMessageForm') ||
                      document.getElementById('chatWindowMessageInputField'),
      sendInput:      document.getElementById('chatInputMessageField') ||
                      document.getElementById('chatMessageInputFieldText'),
      miniFeed:       document.getElementById('miniMessagesContainer'),
    };
  }

  updateThreads(threads) {
    this.chatThreads = threads;
    this.renderMiniFeed();
    if (this.chatThreads.length > 0 && !this.chatThreads.some(t => t.id === this.activeChatThreadId)) {
      this.activeChatThreadId = this.chatThreads[0].id;
    }
    this.renderPanel();
    this._loadMessagesForThread(this.activeChatThreadId);
  }

  renderMiniFeed() {
    const { miniFeed } = this._ids();
    if (!miniFeed) return;
    miniFeed.innerHTML = '';

    const unread = this.chatThreads.filter(t => t.unread).length;
    const badge = document.getElementById('sidebarMsgUnreadCount');
    if (badge) badge.textContent = unread;

    this.chatThreads.forEach(t => {
      const item = document.createElement('div');
      item.className = `msg-item ${t.unread ? 'unread' : ''}`;
      item.onclick = () => {
        this.app.switchPortalTab('messages', null);
        this.selectChatThread(t.id);
      };
      item.innerHTML = `
        <div class="msg-av" style="background:${t.avatarColor}; color:${t.textColor}">${t.avatarText}</div>
        <div class="msg-body">
          <div class="msg-name">${this._t(t.name)} <span class="msg-time">${this._t(t.time)}</span></div>
          <div class="msg-preview">${this._t(t.lastMsg)}</div>
        </div>
        ${t.unread ? '<div class="msg-unread-dot"></div>' : ''}
      `;
      miniFeed.appendChild(item);
    });
  }

  renderPanel() {
    const { sidebarThreads, activeAvatar, activeName, activeStatus } = this._ids();
    if (!sidebarThreads) return;
    sidebarThreads.innerHTML = '';

    this.chatThreads.forEach(t => {
      const item = document.createElement('div');
      item.className = `chat-thread-item ${t.id === this.activeChatThreadId ? 'active' : ''}`;
      item.onclick = () => this.selectChatThread(t.id);
      item.style.cssText = `
        display:flex; align-items:center; gap:12px;
        padding:14px 16px; cursor:pointer;
        border-bottom:1px solid var(--border-light);
        transition:background 0.18s;
        ${t.id === this.activeChatThreadId ? 'background:var(--em-pale);' : ''}
      `;
      item.onmouseover = () => { if (t.id !== this.activeChatThreadId) item.style.background = 'var(--bg)'; };
      item.onmouseout = () => { if (t.id !== this.activeChatThreadId) item.style.background = ''; };

      item.innerHTML = `
        <div style="
          width:40px; height:40px; border-radius:50%;
          background:${t.avatarColor}; color:${t.textColor};
          display:flex; align-items:center; justify-content:center;
          font-weight:800; font-size:13.5px; flex-shrink:0;
        ">${t.avatarText}</div>
        <div style="flex:1; min-width:0;">
          <div style="font-weight:700; font-size:13.5px; color:var(--text);">${this._t(t.name)}</div>
          <div style="font-size:11.5px; color:${t.unread ? 'var(--em)' : 'var(--text-muted)'}; 
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:${t.unread ? '700' : '400'};">
            ${t.unread ? (this._t('chat_thread_unread') || '● New message') : this._t(t.status || 'Active Mentor')}
          </div>
        </div>
        ${t.unread ? `<div style="width:8px;height:8px;border-radius:50%;background:var(--em);flex-shrink:0;"></div>` : ''}
      `;
      sidebarThreads.appendChild(item);
    });

    const active = this.chatThreads.find(t => t.id === this.activeChatThreadId);
    if (!active) return;

    if (activeAvatar) {
      activeAvatar.textContent = active.avatarText;
      activeAvatar.style.background = active.avatarColor;
      activeAvatar.style.color = active.textColor;
    }
    if (activeName) activeName.textContent = this._t(active.name);
    if (activeStatus) {
      activeStatus.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#22c55e;margin-right:5px;"></span>${this._t('Online') || 'Online'}`;
    }
  }

  selectChatThread(id) {
    this.activeChatThreadId = id;

    const t = this.chatThreads.find(x => x.id === id);
    if (t && t.unread) {
      t.unread = false;
      try {
        const threads = JSON.parse(localStorage.getItem('mahfouz_chat_threads') || '[]');
        const match = threads.find(x => x.id === id);
        if (match) { match.unread = false; localStorage.setItem('mahfouz_chat_threads', JSON.stringify(threads)); }
      } catch {}
    }

    this.renderPanel();
    this.renderMiniFeed();
    this._loadMessagesForThread(id);
  }

  _loadMessagesForThread(id) {
    const dbService = window.dbService;
    if (!dbService) return;

    if (this.activeMessagesListener) {
      this.activeMessagesListener();
      this.activeMessagesListener = null;
    }

    const { messagesPanel } = this._ids();
    if (!messagesPanel) return;

    messagesPanel.innerHTML = `
      <div style="display:flex;justify-content:center;align-items:center;height:100%;min-height:160px;">
        <i class="ti ti-loader" style="animation:spin 1s infinite linear;font-size:28px;color:var(--em)"></i>
      </div>`;

    this.activeMessagesListener = dbService.watchChatMessages(id, msgs => {
      messagesPanel.innerHTML = '';

      // Determine my ID
      let myId = 'yasmine';
      try {
        const user = JSON.parse(localStorage.getItem('mahfouz_user') || '{}');
        myId = user.uid === 'sim-yasmine-uid' ? 'yasmine' : (user.uid || 'yasmine');
      } catch {}

      if (!msgs || msgs.length === 0) {
        messagesPanel.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;
            height:100%;min-height:160px;color:var(--text-muted);gap:10px;">
            <i class="ti ti-message-off" style="font-size:40px;opacity:0.3;"></i>
            <span style="font-size:13px;">${this._t('No messages yet') || 'Start the conversation!'}</span>
          </div>`;
        return;
      }

      msgs.forEach(m => {
        const isMine = m.senderId === myId || m.senderId === 'yasmine';
        const bubble = document.createElement('div');
        bubble.style.cssText = `
          display:flex; flex-direction:column;
          align-items:${isMine ? 'flex-end' : 'flex-start'};
          margin-bottom:14px;
          animation:fadeInMsg 0.25s ease;
        `;

        const msgText = this._t(m.text) || m.text || '';
        const msgTime = m.time || '';

        bubble.innerHTML = `
          <div style="
            max-width:74%;
            padding:10px 15px;
            border-radius:${isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px'};
            background:${isMine ? 'var(--em)' : 'var(--surface)'};
            color:${isMine ? '#fff' : 'var(--text)'};
            font-size:13.5px; line-height:1.55;
            box-shadow:0 1px 5px rgba(0,0,0,0.09);
            border:${isMine ? 'none' : '1px solid var(--border-light)'};
            word-wrap:break-word;
          ">${msgText}</div>
          <div style="font-size:10.5px;color:var(--text-muted);margin-top:4px;padding:0 3px;">${msgTime}</div>
        `;
        messagesPanel.appendChild(bubble);
      });

      messagesPanel.scrollTop = messagesPanel.scrollHeight;
    });
  }

  _showTypingIndicator() {
    const { messagesPanel } = this._ids();
    if (!messagesPanel || this.isTypingShown) return;
    this.isTypingShown = true;

    const typing = document.createElement('div');
    typing.id = 'typing-indicator-bubble';
    typing.style.cssText = 'display:flex;align-items:flex-start;margin-bottom:12px;animation:fadeInMsg 0.25s ease;';
    typing.innerHTML = `
      <div style="
        padding:12px 16px;
        border-radius:18px 18px 18px 4px;
        background:var(--surface);
        border:1px solid var(--border-light);
        box-shadow:0 1px 4px rgba(0,0,0,0.08);
        display:flex;gap:5px;align-items:center;
      ">
        <span style="width:7px;height:7px;border-radius:50%;background:var(--text-muted);animation:typingDot 1.2s 0s infinite;display:inline-block;"></span>
        <span style="width:7px;height:7px;border-radius:50%;background:var(--text-muted);animation:typingDot 1.2s 0.2s infinite;display:inline-block;"></span>
        <span style="width:7px;height:7px;border-radius:50%;background:var(--text-muted);animation:typingDot 1.2s 0.4s infinite;display:inline-block;"></span>
      </div>
    `;
    messagesPanel.appendChild(typing);
    messagesPanel.scrollTop = messagesPanel.scrollHeight;
  }

  _hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator-bubble');
    if (indicator) indicator.remove();
    this.isTypingShown = false;
  }

  _injectTypingCSS() {
    if (document.getElementById('messages-anim-css')) return;
    const style = document.createElement('style');
    style.id = 'messages-anim-css';
    style.textContent = `
      @keyframes typingDot {
        0%,60%,100%{transform:translateY(0);opacity:0.4}
        30%{transform:translateY(-5px);opacity:1}
      }
      @keyframes fadeInMsg {
        from{opacity:0;transform:translateY(8px)}
        to{opacity:1;transform:translateY(0)}
      }
    `;
    document.head.appendChild(style);
  }

  async sendDirectMessage(e) {
    if (e) e.preventDefault();
    const { sendInput } = this._ids();
    if (!sendInput) return;
    const val = sendInput.value.trim();
    if (!val) return;

    const currentThreadId = this.activeChatThreadId;
    sendInput.value = '';
    sendInput.focus();

    const dbService = window.dbService;
    if (!dbService) return;

    try {
      await dbService.sendChatMessage(currentThreadId, 'student', val);

      setTimeout(() => this._showTypingIndicator(), 700);

      const lower = val.toLowerCase();
      const delay = 1800 + Math.random() * 1200;

      setTimeout(async () => {
        this._hideTypingIndicator();

        let reply = '';
        if (lower.includes('tajweed') || lower.includes('makhraj') || lower.includes('articulation')) {
          reply = `Wa alaykum assalam, Yasmine! Please review the Makhraj chart (pages 12-15 in your workbook), focusing on the throat letters. May Allah make it easy for you!`;
        } else if (lower.includes('memorized') || lower.includes('hifz') || lower.includes('progress') || lower.includes('surah')) {
          reply = `Masha'Allah! Your progress is excellent. Let's review Surah An-Nas together next session to perfect your recitation, insha'Allah.`;
        } else if (lower.includes('cancel') || lower.includes('reschedule')) {
          reply = `JazakAllah khayran for letting me know. Please check the portal scheduler and pick a new slot. No worries at all!`;
        } else {
          const replies = [
            `Wa alaykum assalam, Yasmine. I have noted your message. Insha'Allah we'll discuss this during our session. Keep up your daily review!`,
            `JazakAllah khayran for reaching out, Yasmine. Continue your practice and I'll address your question in our next class, barakAllahu feek.`,
          ];
          reply = replies[Math.floor(Math.random() * replies.length)];
        }

        await dbService.sendChatMessage(currentThreadId, 'teacher', reply);

        // Push notification for incoming reply
        if (window.mahfouzNotifications) {
          window.mahfouzNotifications.push({
            type: 'message', icon: 'ti-message',
            titleEn: 'New Message',
            titleAr: 'رسالة جديدة',
            descEn: reply.substring(0, 60) + '...',
            descAr: 'رد جديد من معلمك',
          });
        }
      }, delay);

    } catch (err) {
      console.error('Failed to send message:', err);
    }
  }

  // Alias for teacher-side usage
  async sendMessageSubmit() {
    await this.sendDirectMessage(null);
  }

  bindEvents() {
    // Try both form IDs
    const formIds = ['chatSendMessageForm', 'chatWindowMessageInputField'];
    formIds.forEach(formId => {
      const form = document.getElementById(formId);
      if (form) {
        form.removeAttribute('onsubmit');
        form.addEventListener('submit', e => this.sendDirectMessage(e));
      }
    });
  }

  _t(text) {
    if (!text) return '';
    if (window.mahfouzTranslate) return window.mahfouzTranslate(text);
    return text;
  }
}

window.Messages = Messages;
