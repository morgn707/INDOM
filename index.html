<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>indom — منصة الذكاء الاصطناعي</title>

  <link rel="manifest" href="/manifest.json" />
  <meta name="theme-color" content="#9f7aea" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="indom" />
  <link rel="apple-touch-icon" sizes="180x180" href="/icon-192.png" />

  <style>
    :root {
      --bg: #0f0d1a;
      --panel: #19152b;
      --panel-2: #241f3d;
      --border: rgba(255, 255, 255, 0.12);
      --text: #f5f3ff;
      --muted: #a69ec7;
      --accent: #9f7aea;
      --accent-2: #7c3aed;
      --danger: #ef4444;
      --ok: #22c55e;
    }

    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif;
    }

    .hidden { display: none !important; }

    .auth-screen {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 20px;
      background: radial-gradient(circle at top, rgba(159, 122, 234, 0.2), transparent 55%), var(--bg);
    }

    .auth-card {
      width: 100%;
      max-width: 420px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }

    .brand-title { margin: 0; font-size: 28px; font-weight: 800; }
    .brand-sub { margin: 6px 0 16px; color: var(--muted); font-size: 14px; }

    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      background: var(--panel-2);
      padding: 4px;
      border-radius: 12px;
      border: 1px solid var(--border);
    }

    .tab-btn {
      flex: 1;
      border: 0;
      border-radius: 9px;
      padding: 9px 12px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      background: transparent;
      color: var(--muted);
    }

    .tab-btn.active { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #fff; }

    .field { margin-bottom: 14px; }
    .field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }

    .field input, select, textarea {
      width: 100%;
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 14px;
      font-size: 15px;
      outline: none;
    }

    .field input:focus, select:focus, textarea:focus { border-color: var(--accent); }

    .btn {
      border: 0;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      color: #fff;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-ghost { background: var(--panel-2); color: var(--text); border: 1px solid var(--border); }
    .btn-danger { background: rgba(239, 68, 68, 0.16); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.35); }
    .btn-live { background: rgba(34, 197, 94, 0.18); color: #86efac; border: 1px solid rgba(34, 197, 94, 0.45); }
    .error-text { color: #fca5a5; font-size: 13px; margin: 10px 0 0; min-height: 18px; }

    .app-shell { height: 100dvh; display: flex; flex-direction: column; }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: calc(10px + env(safe-area-inset-top)) 14px 10px;
      background: var(--panel);
      border-bottom: 1px solid var(--border);
      flex-wrap: wrap;
    }

    .topbar-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .role-badge {
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(159, 122, 234, 0.22);
      color: #e9d5ff;
      white-space: nowrap;
    }

    .topbar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      background: rgba(25, 21, 43, 0.75);
      border-bottom: 1px solid var(--border);
      font-size: 13px;
    }

    .toolbar select { width: auto; padding: 6px 10px; font-size: 13px; border-radius: 10px; }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: 10px;
      background: var(--panel-2);
      color: var(--muted);
    }

    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--muted); }
    .dot.ok { background: var(--ok); }
    .dot.warn { background: var(--danger); }

    .chat-area {
      flex: 1;
      overflow-y: auto;
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .msg {
      max-width: 88%;
      padding: 12px 14px;
      border-radius: 16px;
      line-height: 1.65;
      font-size: 15px;
      word-wrap: break-word;
    }

    .msg.user {
      align-self: flex-start;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #fff;
    }

    .msg.assistant {
      align-self: flex-end;
      background: var(--panel);
      border: 1px solid var(--border);
    }

    .msg-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 8px;
      font-size: 11px;
      color: var(--muted);
    }

    .speak-btn {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 4px 9px;
      font-size: 11px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .composer {
      padding: 10px 14px calc(12px + env(safe-area-inset-bottom));
      background: var(--panel);
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .composer-row { display: flex; gap: 8px; align-items: flex-end; }
    .icon-btn { width: 46px; height: 46px; padding: 0; border-radius: 13px; flex-shrink: 0; }
    .icon-btn.recording { border-color: var(--danger); color: #fca5a5; background: rgba(239, 68, 68, 0.2); }
    .composer textarea { flex: 1; min-height: 46px; max-height: 140px; resize: none; }

    .files-preview { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; color: var(--muted); }
    .file-chip { background: var(--panel-2); border: 1px solid var(--border); padding: 4px 8px; border-radius: 8px; }

    .drawer {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      display: grid;
      place-items: center;
      padding: 16px;
      z-index: 50;
    }

    .drawer-card {
      width: 100%;
      max-width: 600px;
      max-height: 88dvh;
      overflow-y: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 20px;
    }

    .perm-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; font-size: 13px; }
    .perm-item {
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--panel-2);
      border: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    .status-dot {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
    }
    .status-dot.in { background: rgba(34, 197, 94, 0.18); color: #86efac; }
    .status-dot.out { background: rgba(239, 68, 68, 0.18); color: #fca5a5; }
    .status-dot::before {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: currentColor;
    }

    .svg-ico { width: 18px; height: 18px; display: block; }
  </style>
</head>
<body>
  <section id="authScreen" class="auth-screen">
    <div class="auth-card">
      <h1 class="brand-title">indom</h1>
      <p class="brand-sub">دخول موثق عبر السيرفر، إنشاء حساب جديد، أو دخول كضيف</p>

      <div class="tabs">
        <button id="tabLogin" class="tab-btn active" type="button">تسجيل دخول</button>
        <button id="tabRegister" class="tab-btn" type="button">إنشاء حساب</button>
      </div>

      <form id="loginForm">
        <div class="field">
          <label for="identifierInput">اسم المستخدم أو البريد الإلكتروني</label>
          <input id="identifierInput" type="text" autocomplete="username" required placeholder="اسم المستخدم" />
        </div>
        <div class="field">
          <label for="passwordInput">كلمة المرور</label>
          <input id="passwordInput" type="password" autocomplete="current-password" required placeholder="••••••••" />
        </div>
        <button id="loginBtn" class="btn" type="submit" style="width: 100%;">دخول</button>
        <p id="loginError" class="error-text"></p>
      </form>

      <form id="registerForm" class="hidden">
        <div class="field">
          <label for="regUsername">اسم المستخدم</label>
          <input id="regUsername" type="text" required placeholder="اسم المستخدم" />
        </div>
        <div class="field">
          <label for="regEmail">البريد الإلكتروني</label>
          <input id="regEmail" type="email" required placeholder="user@example.com" />
        </div>
        <div class="field">
          <label for="regPassword">كلمة المرور</label>
          <input id="regPassword" type="password" required minlength="6" placeholder="6 أحرف على الأقل" />
        </div>
        <button id="registerBtn" class="btn" type="submit" style="width: 100%;">إنشاء حساب</button>
        <p id="registerError" class="error-text"></p>
      </form>

      <button id="guestBtn" class="btn btn-ghost" type="button" style="width: 100%; margin-top: 10px;">
        دخول كضيف (Member)
      </button>
    </div>
  </section>

  <section id="appShell" class="app-shell hidden">
    <header class="topbar">
      <div class="topbar-left">
        <strong>indom</strong>
        <span id="userBadge" class="role-badge">Owner</span>
      </div>
      <div class="topbar-actions">
        <button id="openLogsBtn" class="btn btn-ghost hidden" type="button" style="padding: 8px 10px; font-size: 12px;">اللوق</button>
        <button id="openSettingsBtn" class="btn btn-ghost" type="button" style="padding: 8px 10px; font-size: 12px;">الصلاحيات</button>
        <button id="logoutBtn" class="btn btn-danger" type="button" style="padding: 8px 10px; font-size: 12px;">خروج</button>
      </div>
    </header>

    <div class="toolbar">
      <button id="liveVoiceBtn" class="btn btn-ghost" type="button" style="padding: 6px 10px; font-size: 13px;">
        مكالمة صوتية: مغلقة
      </button>

      <select id="voiceGenderSelect" title="صوت المساعد">
        <option value="female">صوت: أنثى</option>
        <option value="male">صوت: ذكر</option>
        <option value="off">الصوت: إيقاف</option>
      </select>

      <button id="clearChatBtn" class="btn btn-ghost" type="button" style="padding: 6px 10px; font-size: 13px;">مسح المحادثة</button>

      <span class="status-pill">
        <span id="healthDot" class="dot"></span>
        <span id="healthText">جاري الفحص...</span>
      </span>
    </div>

    <main id="chatArea" class="chat-area">
      <div class="msg assistant">
        أهلاً بك في <strong>indom</strong>. جلستك محفوظة حتى تضغط <strong>خروج</strong>.
      </div>
    </main>

    <form id="chatForm" class="composer">
      <div id="filesPreview" class="files-preview"></div>
      <div class="composer-row">
        <label class="btn btn-ghost icon-btn" title="إرفاق صورة أو ملف" style="cursor: pointer;">
          <svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
          </svg>
          <input id="fileInput" type="file" accept="image/*,.txt,.md,.json,.csv,.pdf" multiple class="hidden" />
        </label>

        <button id="micBtn" class="btn btn-ghost icon-btn" type="button" title="التحدث مع indom">
          <svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="2" width="6" height="12" rx="3"/>
            <path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/>
          </svg>
        </button>

        <textarea id="messageInput" placeholder="اكتب رسالتك هنا..."></textarea>

        <button id="sendOrStopBtn" class="btn icon-btn" type="submit" title="إرسال">
          <svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M12 19V5M5 12l7-7 7 7"/>
          </svg>
        </button>
      </div>
    </form>
  </section>

  <!-- درج الصلاحيات وإعدادات المطور -->
  <div id="settingsDrawer" class="drawer hidden">
    <div class="drawer-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0;">الصلاحيات وإعدادات المطور</h3>
        <button id="closeSettingsBtn" class="btn btn-ghost" type="button" style="padding: 6px 12px;">إغلاق</button>
      </div>

      <div class="field" style="margin-top: 14px;">
        <label for="modeSelect">الوضع</label>
        <select id="modeSelect">
          <option value="normal">شخص عادي (يمكنه الخروج في أي وقت)</option>
          <option value="developer">وضع المطور (أدوات وتشخيص متقدم)</option>
        </select>
        <small style="color: var(--muted); display: block; margin-top: 6px;">
          ملاحظة: زر «خروج» متاح دائماً في الأعلى ولا يتم حجبه.
        </small>
      </div>

      <div id="devPanel" class="hidden" style="margin-bottom: 14px; padding: 12px; border-radius: 12px; background: var(--panel-2); border: 1px solid var(--border); font-size: 13px;">
        <strong>تشخيص المطور:</strong>
        <div id="devStats" style="color: var(--muted); margin-top: 6px;"></div>
      </div>

      <div class="field">
        <label for="systemPromptInput">تعليمات النظام (System Prompt)</label>
        <textarea id="systemPromptInput" rows="4" placeholder="أنت indom مساعد ذكاء اصطناعي احترافي باللغة العربية..."></textarea>
      </div>

      <button id="savePromptBtn" class="btn" type="button">حفظ التعليمات</button>

      <div id="permissionsSummary" style="margin-top: 16px; color: var(--muted); font-size: 13px;"></div>
      <div id="permissionsGrid" class="perm-list"></div>
    </div>
  </div>

  <!-- درج اللوق وإدارة الرتب -->
  <div id="logsDrawer" class="drawer hidden">
    <div class="drawer-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0;">سجل الدخول والرتب (اللوق)</h3>
        <button id="closeLogsBtn" class="btn btn-ghost" type="button" style="padding: 6px 12px;">إغلاق</button>
      </div>

      <div class="field" style="margin-top: 14px;">
        <input id="userSearchInput" type="search" placeholder="ابحث بالاسم أو البريد الإلكتروني..." />
      </div>

      <div id="usersList" class="perm-list"></div>

      <h4 style="margin: 18px 0 6px;">آخر الأحداث</h4>
      <div id="auditList" class="perm-list"></div>
    </div>
  </div>

  <script>
    const SESSION_KEY = 'indom_session_v1';
    const PROMPT_KEY = 'indom_system_prompt_v1';
    const VOICE_KEY = 'indom_voice_gender_v1';
    const MODE_KEY = 'indom_user_mode_v1';

    const STOP_SVG = '<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
    const SEND_SVG = '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    const SPEAKER_SVG = '<svg style="width:13px;height:13px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';

    let session = null;
    let history = [];
    let attachedFiles = [];
    let permissionsSchema = null;
    let activeAbortController = null;
    let isGenerating = false;
    let typeTimer = null;
    let recognition = null;
    let isListening = false;
    let liveCallActive = false;
    let currentAudioEl = null;
    let voicesCache = [];

    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');
    const guestBtn = document.getElementById('guestBtn');

    const authScreen = document.getElementById('authScreen');
    const appShell = document.getElementById('appShell');
    const userBadge = document.getElementById('userBadge');
    const openLogsBtn = document.getElementById('openLogsBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const liveVoiceBtn = document.getElementById('liveVoiceBtn');
    const voiceGenderSelect = document.getElementById('voiceGenderSelect');
    const fileInput = document.getElementById('fileInput');
    const micBtn = document.getElementById('micBtn');
    const filesPreview = document.getElementById('filesPreview');
    const clearChatBtn = document.getElementById('clearChatBtn');
    const healthDot = document.getElementById('healthDot');
    const healthText = document.getElementById('healthText');
    const chatArea = document.getElementById('chatArea');
    const chatForm = document.getElementById('chatForm');
    const messageInput = document.getElementById('messageInput');
    const sendOrStopBtn = document.getElementById('sendOrStopBtn');

    const settingsDrawer = document.getElementById('settingsDrawer');
    const openSettingsBtn = document.getElementById('openSettingsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const modeSelect = document.getElementById('modeSelect');
    const devPanel = document.getElementById('devPanel');
    const devStats = document.getElementById('devStats');
    const systemPromptInput = document.getElementById('systemPromptInput');
    const savePromptBtn = document.getElementById('savePromptBtn');
    const permissionsSummary = document.getElementById('permissionsSummary');
    const permissionsGrid = document.getElementById('permissionsGrid');

    const logsDrawer = document.getElementById('logsDrawer');
    const closeLogsBtn = document.getElementById('closeLogsBtn');
    const userSearchInput = document.getElementById('userSearchInput');
    const usersList = document.getElementById('usersList');
    const auditList = document.getElementById('auditList');

    function refreshVoices() {
      if (!('speechSynthesis' in window)) return [];
      voicesCache = window.speechSynthesis.getVoices() || [];
      return voicesCache;
    }
    if ('speechSynthesis' in window) {
      refreshVoices();
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }

    voiceGenderSelect.value = localStorage.getItem(VOICE_KEY) || 'female';
    voiceGenderSelect.addEventListener('change', () => {
      localStorage.setItem(VOICE_KEY, voiceGenderSelect.value);
      stopAllAudio();
    });

    modeSelect.value = localStorage.getItem(MODE_KEY) || 'normal';
    function applyUserMode() {
      const isDev = modeSelect.value === 'developer';
      devPanel.classList.toggle('hidden', !isDev);
      if (isDev) {
        devStats.textContent = `المستخدم: ${session?.username || '-'} | الرتبة: ${session?.role || '-'} | الرسائل بالجلسة: ${history.length}`;
      }
    }
    modeSelect.addEventListener('change', () => {
      localStorage.setItem(MODE_KEY, modeSelect.value);
      applyUserMode();
    });

    function stopAllAudio() {
      if (currentAudioEl) { currentAudioEl.pause(); currentAudioEl = null; }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    function updateLiveVoiceButton() {
      liveVoiceBtn.className = liveCallActive ? 'btn btn-live' : 'btn btn-ghost';
      liveVoiceBtn.textContent = liveCallActive ? 'مكالمة صوتية: نشطة' : 'مكالمة صوتية: مغلقة';
    }

    liveVoiceBtn.addEventListener('click', () => {
      liveCallActive = !liveCallActive;
      updateLiveVoiceButton();
      if (liveCallActive) {
        if (voiceGenderSelect.value === 'off') {
          voiceGenderSelect.value = 'female';
          localStorage.setItem(VOICE_KEY, 'female');
        }
        startSpeechRecognition(true);
      } else {
        stopSpeechRecognition();
        stopAllAudio();
      }
    });

    function setSendButtonMode(generating) {
      isGenerating = generating;
      if (generating) {
        sendOrStopBtn.type = 'button';
        sendOrStopBtn.innerHTML = STOP_SVG;
        sendOrStopBtn.title = 'إيقاف المحادثة';
      } else {
        sendOrStopBtn.type = 'submit';
        sendOrStopBtn.innerHTML = SEND_SVG;
        sendOrStopBtn.title = 'إرسال';
      }
    }

    sendOrStopBtn.addEventListener('click', () => {
      if (isGenerating) {
        if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
        if (activeAbortController) activeAbortController.abort();
        stopAllAudio();
        setSendButtonMode(false);
      }
    });

    function pickVoice(gender) {
      const voices = voicesCache.length ? voicesCache : refreshVoices();
      if (!voices.length) return null;
      const arVoices = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('ar'));
      const pool = arVoices.length ? arVoices : voices;
      const femaleHints = ['female', 'woman', 'laila', 'salma', 'fatima', 'sana', 'zeina', 'maryam', 'hoda', 'siri', 'mageda', 'noura'];
      const maleHints = ['male', 'man', 'tarik', 'majed', 'omar', 'ali', 'hamed', 'farid', 'tariq', 'mehdi'];
      const hints = gender === 'male' ? maleHints : femaleHints;
      return pool.find((v) => hints.some((h) => (v.name || '').toLowerCase().includes(h))) || pool[0];
    }

    function splitForSpeech(text) {
      const clean = String(text || '').replace(/[*#_`~]/g, '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
      if (!clean) return [];
      return (clean.match(/[^.!?؟\n]+[.!?؟\n]?/g) || [clean]).map((p) => p.trim()).filter(Boolean).slice(0, 12);
    }

    async function speakWithServerFallback(text, gender) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, gender })
        });
        if (!res.ok || !(res.headers.get('content-type') || '').includes('audio')) return false;
        const blob = await res.blob();
        if (!blob.size) return false;
        stopAllAudio();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        currentAudioEl = audio;
        return await new Promise((resolve) => {
          audio.onended = () => { URL.revokeObjectURL(url); resolve(true); };
          audio.onerror = () => { URL.revokeObjectURL(url); resolve(false); };
          audio.play().catch(() => resolve(false));
        });
      } catch (_) {
        return false;
      }
    }

    function runBrowserSpeech(chunks, mode, voice, onDone) {
      if (!('speechSynthesis' in window)) { if (onDone) onDone(); return; }
      let idx = 0;
      const speakNext = () => {
        if (idx >= chunks.length) { if (onDone) onDone(); return; }
        const utter = new SpeechSynthesisUtterance(chunks[idx++]);
        utter.lang = voice?.lang || 'ar-SA';
        utter.pitch = mode === 'male' ? 0.78 : 1.22;
        utter.rate = mode === 'male' ? 0.96 : 1.04;
        if (voice) utter.voice = voice;
        utter.onend = speakNext;
        utter.onerror = speakNext;
        window.speechSynthesis.speak(utter);
      };
      speakNext();
    }

    function speakText(text, onDone) {
      const mode = voiceGenderSelect.value;
      if (mode === 'off') { if (onDone) onDone(); return; }
      const chunks = splitForSpeech(text);
      if (!chunks.length) { if (onDone) onDone(); return; }
      stopAllAudio();

      speakWithServerFallback(chunks.join(' '), mode).then((played) => {
        if (played) { if (onDone) onDone(); return; }
        runBrowserSpeech(chunks, mode, pickVoice(mode), onDone);
      });
    }

    function stopSpeechRecognition() {
      if (recognition) { try { recognition.stop(); } catch (_) {} }
      isListening = false;
      micBtn.classList.remove('recording');
    }

    function startSpeechRecognition(autoSend = false) {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        appendAssistantTyped('المتصفح الحالي لا يدعم الإملاء الصوتي المباشر؛ استخدم ميكروفون الكيبورد.', false);
        liveCallActive = false;
        updateLiveVoiceButton();
        return;
      }
      if (isListening) { stopSpeechRecognition(); return; }
      stopAllAudio();

      recognition = new SpeechRec();
      recognition.lang = 'ar-SA';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => { isListening = true; micBtn.classList.add('recording'); };
      recognition.onresult = (event) => {
        const transcript = (event.results?.[0]?.[0]?.transcript || '').trim();
        if (!transcript) return;
        messageInput.value = transcript;
        if (autoSend || liveCallActive) chatForm.requestSubmit();
      };
      recognition.onend = () => { isListening = false; micBtn.classList.remove('recording'); };
      recognition.onerror = () => { isListening = false; micBtn.classList.remove('recording'); };
      try { recognition.start(); } catch (_) {}
    }

    function setAuthTab(mode) {
      const isLogin = mode === 'login';
      tabLogin.classList.toggle('active', isLogin);
      tabRegister.classList.toggle('active', !isLogin);
      loginForm.classList.toggle('hidden', !isLogin);
      registerForm.classList.toggle('hidden', isLogin);
      loginError.textContent = '';
      registerError.textContent = '';
    }

    tabLogin.addEventListener('click', () => setAuthTab('login'));
    tabRegister.addEventListener('click', () => setAuthTab('register'));

    function escapeHtml(str = '') {
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function formatReply(text = '') {
      return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    }

    // حفظ الجلسة في localStorage حتى يضغط المستخدم خروج صراحة
    function saveSession(data) {
      session = data;
      if (data) localStorage.setItem(SESSION_KEY, JSON.stringify(data));
      else localStorage.removeItem(SESSION_KEY);
    }

    function loadSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    function appendUserMessage(content) {
      const div = document.createElement('div');
      div.className = 'msg user';
      div.innerHTML = escapeHtml(content).replace(/\n/g, '<br>');
      chatArea.appendChild(div);
      chatArea.scrollTop = chatArea.scrollHeight;
    }

    function appendAssistantTyped(fullText, showSpeak = true) {
      return new Promise((resolve) => {
        const div = document.createElement('div');
        div.className = 'msg assistant';
        const body = document.createElement('div');
        div.appendChild(body);
        chatArea.appendChild(div);

        const text = String(fullText || '');
        let i = 0;
        const step = text.length > 500 ? 4 : 2;

        typeTimer = setInterval(() => {
          i = Math.min(text.length, i + step);
          body.innerHTML = formatReply(text.slice(0, i));
          chatArea.scrollTop = chatArea.scrollHeight;
          if (i >= text.length) {
            clearInterval(typeTimer);
            typeTimer = null;
            if (showSpeak) {
              const footer = document.createElement('div');
              footer.className = 'msg-footer';
              const brand = document.createElement('span');
              brand.textContent = 'indom';
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'speak-btn';
              btn.innerHTML = `${SPEAKER_SVG}<span>استماع</span>`;
              btn.addEventListener('click', () => speakText(text));
              footer.appendChild(brand);
              footer.appendChild(btn);
              div.appendChild(footer);
            }
            resolve();
          }
        }, 22);
      });
    }

    async function checkHealth() {
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        if (data.ok && (data.hasGroq || data.hasOpenRouter)) {
          healthDot.className = 'dot ok';
          healthText.textContent = 'متصل وجاهز';
        } else {
          healthDot.className = 'dot warn';
          healthText.textContent = 'نقص في مفاتيح المحرك';
        }
      } catch (_) {
        healthDot.className = 'dot warn';
        healthText.textContent = 'تعذر الفحص';
      }
    }

    async function loadPermissions() {
      try {
        const res = await fetch('/api/permissions');
        permissionsSchema = await res.json();
        renderPermissions();
      } catch (_) {}
    }

    async function canDo(permission) {
      if (!session) return false;
      if (session.role === 'Owner') return true;
      try {
        const res = await fetch('/api/rbac/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: session.role, permission })
        });
        const data = await res.json();
        return Boolean(data.allowed);
      } catch (_) {
        return false;
      }
    }

    function renderPermissions() {
      if (!permissionsSchema) return;
      const total = permissionsSchema.meta?.totalPermissions ?? 72;
      const roleDef = permissionsSchema.roles?.[session?.role] || {};
      permissionsSummary.textContent = `الرتبة: ${roleDef.label || session?.role || 'Member'} | إجمالي الصلاحيات: ${total}`;

      permissionsGrid.innerHTML = '';
      for (const g of (permissionsSchema.groups || [])) {
        for (const p of (g.permissions || [])) {
          const allowed = Boolean(roleDef.grantAll || roleDef.permissions?.[p.key] || p.default?.[session?.role]);
          const item = document.createElement('div');
          item.className = 'perm-item';
          item.innerHTML = `<span>${p.label || p.key}</span><strong>${allowed ? '✓' : '✕'}</strong>`;
          permissionsGrid.appendChild(item);
        }
      }
    }

    async function loadLogsAndUsers(query = '') {
      if (!session?.token || !['Owner', 'Admin'].includes(session.role)) return;
      try {
        const res = await fetch(`/api/admin/users?q=${encodeURIComponent(query)}`, {
          headers: { Authorization: `Bearer ${session.token}` }
        });
        if (!res.ok) return;
        const data = await res.json();

        usersList.innerHTML = '';
        for (const u of (data.users || [])) {
          const row = document.createElement('div');
          row.className = 'perm-item';
          const isOwner = u.role === 'Owner';
          const statusClass = u.online ? 'in' : 'out';
          const statusText = u.online ? 'مسجل دخول' : 'مسجل خروج';

          const selectHtml = isOwner
            ? '<strong>Owner</strong>'
            : `<select data-uid="${escapeHtml(u.id)}" class="role-select" style="width:auto;padding:5px 8px;font-size:12px;">
                <option value="Member" ${u.role === 'Member' ? 'selected' : ''}>Member</option>
                <option value="Moderator" ${u.role === 'Moderator' ? 'selected' : ''}>Moderator</option>
                <option value="Admin" ${u.role === 'Admin' ? 'selected' : ''}>Admin</option>
              </select>`;

          row.innerHTML = `
            <div>
              <div><strong>${escapeHtml(u.username)}</strong> <span class="status-dot ${statusClass}">${statusText}</span></div>
              <div style="font-size:11px;color:var(--muted);">${escapeHtml(u.email || 'بدون بريد')}</div>
            </div>
            ${selectHtml}
          `;
          usersList.appendChild(row);
        }

        usersList.querySelectorAll('.role-select').forEach((sel) => {
          sel.addEventListener('change', async () => {
            await fetch('/api/admin/set-role', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
              body: JSON.stringify({ userId: sel.dataset.uid, role: sel.value })
            });
            loadLogsAndUsers(userSearchInput.value.trim());
          });
        });

        auditList.innerHTML = '';
        for (const ev of (data.logs || []).slice(0, 25)) {
          const item = document.createElement('div');
          item.className = 'perm-item';
          const isIn = ev.action === 'login' || ev.action === 'register';
          const isOut = ev.action === 'logout';
          const badge = isIn
            ? '<span class="status-dot in">مسجل دخول</span>'
            : isOut
            ? '<span class="status-dot out">مسجل خروج</span>'
            : '<span class="role-badge">تغيير رتبة</span>';
          item.innerHTML = `
            <div><strong>${escapeHtml(ev.username)}</strong> <span style="font-size:11px;color:var(--muted);">${escapeHtml(ev.email || '')}</span></div>
            ${badge}
          `;
          auditList.appendChild(item);
        }
      } catch (_) {}
    }

    async function enterApp() {
      authScreen.classList.add('hidden');
      appShell.classList.remove('hidden');
      userBadge.textContent = `${session.username || session.name || 'مستخدم'} • ${session.role}`;
      openLogsBtn.classList.toggle('hidden', !['Owner', 'Admin'].includes(session.role));
      systemPromptInput.value = localStorage.getItem(PROMPT_KEY) || '';
      updateLiveVoiceButton();
      applyUserMode();

      const canEditPrompt = await canDo('system.prompt.edit');
      systemPromptInput.disabled = !canEditPrompt;
      savePromptBtn.disabled = !canEditPrompt;

      await Promise.all([checkHealth(), loadPermissions()]);
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.textContent = '';
      loginBtn.disabled = true;
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: document.getElementById('identifierInput').value.trim(),
            password: document.getElementById('passwordInput').value
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'بيانات الدخول غير صحيحة');
        saveSession(data);
        await enterApp();
      } catch (err) {
        loginError.textContent = err.message;
      } finally {
        loginBtn.disabled = false;
      }
    });

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      registerError.textContent = '';
      registerBtn.disabled = true;
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: document.getElementById('regUsername').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            password: document.getElementById('regPassword').value
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الحساب');
        saveSession(data);
        await enterApp();
      } catch (err) {
        registerError.textContent = err.message;
      } finally {
        registerBtn.disabled = false;
      }
    });

    guestBtn.addEventListener('click', async () => {
      guestBtn.disabled = true;
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guest: true })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'تعذر دخول الضيف');
        saveSession(data);
        await enterApp();
      } catch (err) {
        loginError.textContent = err.message;
      } finally {
        guestBtn.disabled = false;
      }
    });

    logoutBtn.addEventListener('click', async () => {
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (session?.token) headers.Authorization = `Bearer ${session.token}`;
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers,
          body: JSON.stringify({ id: session?.id, username: session?.username, email: session?.email, role: session?.role })
        });
      } catch (_) {}

      liveCallActive = false;
      updateLiveVoiceButton();
      stopSpeechRecognition();
      stopAllAudio();
      saveSession(null);
      history = [];
      attachedFiles = [];
      filesPreview.innerHTML = '';
      appShell.classList.add('hidden');
      authScreen.classList.remove('hidden');
      setAuthTab('login');
    });

    openLogsBtn.addEventListener('click', () => {
      logsDrawer.classList.remove('hidden');
      loadLogsAndUsers(userSearchInput.value.trim());
    });
    closeLogsBtn.addEventListener('click', () => logsDrawer.classList.add('hidden'));
    userSearchInput.addEventListener('input', () => loadLogsAndUsers(userSearchInput.value.trim()));

    micBtn.addEventListener('click', () => startSpeechRecognition(true));

    fileInput.addEventListener('change', async () => {
      attachedFiles = [];
      filesPreview.innerHTML = '';
      for (const file of Array.from(fileInput.files || []).slice(0, 5)) {
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        attachedFiles.push({ name: file.name, type: file.type, base64 });
        const chip = document.createElement('span');
        chip.className = 'file-chip';
        chip.textContent = file.name;
        filesPreview.appendChild(chip);
      }
    });

    clearChatBtn.addEventListener('click', () => {
      history = [];
      chatArea.innerHTML = '<div class="msg assistant">تم مسح المحادثة.</div>';
    });

    openSettingsBtn.addEventListener('click', () => {
      applyUserMode();
      renderPermissions();
      settingsDrawer.classList.remove('hidden');
    });
    closeSettingsBtn.addEventListener('click', () => settingsDrawer.classList.add('hidden'));

    savePromptBtn.addEventListener('click', async () => {
      if (!(await canDo('system.prompt.edit'))) return;
      localStorage.setItem(PROMPT_KEY, systemPromptInput.value.trim());
      settingsDrawer.classList.add('hidden');
    });

    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isGenerating) return;

      const message = messageInput.value.trim();
      if (!message && attachedFiles.length === 0) return;

      appendUserMessage(message || 'مرفق للتحليل');
      messageInput.value = '';

      const payload = {
        message,
        systemPrompt: localStorage.getItem(PROMPT_KEY) || '',
        history,
        files: attachedFiles
      };

      attachedFiles = [];
      fileInput.value = '';
      filesPreview.innerHTML = '';

      activeAbortController = new AbortController();
      setSendButtonMode(true);

      try {
        const headers = { 'Content-Type': 'application/json' };
        if (session?.token) headers.Authorization = `Bearer ${session.token}`;

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          signal: activeAbortController.signal
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'تعذر إتمام الطلب');

        history.push({ role: 'user', content: message }, { role: 'assistant', content: data.reply });
        await appendAssistantTyped(data.reply, true);

        speakText(data.reply, () => {
          if (liveCallActive && !isGenerating) startSpeechRecognition(true);
        });
      } catch (err) {
        if (err.name === 'AbortError') await appendAssistantTyped('تم إيقاف الرد.', false);
        else await appendAssistantTyped(`تعذر إتمام الطلب: ${err.message}`, false);
      } finally {
        activeAbortController = null;
        setSendButtonMode(false);
      }
    });

    session = loadSession();
    if (session?.token) enterApp();
  </script>
</body>
</html>
