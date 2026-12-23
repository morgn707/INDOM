const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(express.json({ limit: '10mb' }));

const DEFAULT_SYSTEM_PROMPT =
  'أنت indom (إندوم)، مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. لا تذكر اسم أي شركة أو نموذج آخر، وعرّف عن نفسك دائماً باسم indom. اكتب باللغة العربية بوضوح واختصار ذكي ولا تدمج حروفاً لاتينية داخل الكلمات العربية أو تضيف رموزاً من لغات أخرى مثل الصينية أو اليابانية أو الكورية. استخدم الإيموجيات المناسبة باعتدال.';

const INDOM_STYLE_GUIDE = [
  'أسلوب التحدث والبرمجة:',
  '- ابدأ بخلاصة مباشرة وواضحة قبل التفاصيل.',
  '- نظّم الشرح بعناوين قصيرة أو نقاط مرتبة وتجنب الحشو والإطالة غير المفيدة.',
  '- في الأسئلة البرمجية: اذكر اسم الملف/المسار، ثم قدّم كوداً مكتملاً قابلاً للتشغيل مع معالجة الأخطاء والحالات الحدية.',
  '- عند وجود غموض بسيط، أعطِ الحل الأكثر احتمالاً فوراً ثم اختم بسؤال متابعة واحد مختصر.',
  '- حافظ على عربية فصحى سلسة ومباشرة، واكتب المصطلحات التقنية بوضوح دون تكسير الكلمات العربية.'
].join('\n');

const FALLBACK_PERMISSIONS_SCHEMA = {
  version: 2,
  meta: { platform: 'indom', totalPermissions: 72, groupsCount: 12 },
  roles: {
    Owner: { label: 'الأونر', priority: 100, color: '#9f7aea', grantAll: true, locked: true },
    Admin: { label: 'إداري', priority: 80, color: '#63b3ed', grantAll: false, locked: false },
    Moderator: { label: 'مشرف', priority: 50, color: '#48bb78', grantAll: false, locked: false },
    Member: { label: 'عضو', priority: 10, color: '#a09cb8', grantAll: false, locked: true }
  },
  groups: []
};

const USERS_FILE = path.join(__dirname, 'users-store.json');
const MEMORY_FILE = path.join(__dirname, 'indom-memory.json');
const AUDIT_FILE = path.join(__dirname, 'auth-audit-log.json');

let memoryUsers = [];
let indomMemoryStore = {};
let auditLogs = [];

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      return parsed ?? fallback;
    }
  } catch (_) {}
  return fallback;
}

function writeJsonSafe(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (_) {}
}

function loadUsersStore() {
  const parsed = readJsonSafe(USERS_FILE, memoryUsers);
  if (Array.isArray(parsed)) memoryUsers = parsed;
  return Array.isArray(memoryUsers) ? memoryUsers : [];
}

function saveUsersStore(users) {
  memoryUsers = Array.isArray(users) ? users : [];
  writeJsonSafe(USERS_FILE, memoryUsers);
}

function loadAuditLogs() {
  const parsed = readJsonSafe(AUDIT_FILE, auditLogs);
  if (Array.isArray(parsed)) auditLogs = parsed;
  return Array.isArray(auditLogs) ? auditLogs : [];
}

function recordAuditEvent(evt) {
  try {
    const logs = loadAuditLogs();
    logs.unshift({
      id: `evt-${crypto.randomBytes(4).toString('hex')}`,
      userId: evt.userId || 'unknown',
      username: evt.username || 'مستخدم',
      email: evt.email || '',
      role: evt.role || 'Member',
      action: evt.action || 'login',
      at: new Date().toISOString()
    });
    auditLogs = logs.slice(0, 300);
    writeJsonSafe(AUDIT_FILE, auditLogs);
  } catch (_) {}
}

function loadIndomMemory() {
  const parsed = readJsonSafe(MEMORY_FILE, indomMemoryStore);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    indomMemoryStore = parsed;
  }
  return indomMemoryStore || {};
}

function saveIndomMemory() {
  writeJsonSafe(MEMORY_FILE, indomMemoryStore);
}

function updateUserMemory(userKey, userMessage, assistantReply) {
  try {
    const store = loadIndomMemory();
    const entry = store[userKey] || { facts: [], summary: '', turns: 0, updatedAt: '' };
    const cleanMsg = String(userMessage || '').trim();
    if (cleanMsg.length >= 6 && cleanMsg.length <= 240 && !entry.facts.includes(cleanMsg)) {
      entry.facts.push(cleanMsg);
      if (entry.facts.length > 80) entry.facts = entry.facts.slice(-80);
    }
    const snippet = `س: ${cleanMsg.slice(0, 120)} | ج: ${String(assistantReply || '').slice(0, 160)}`;
    entry.summary = `${entry.summary ? entry.summary + '\n' : ''}${snippet}`.slice(-2500);
    entry.turns += 1;
    entry.updatedAt = new Date().toISOString();
    store[userKey] = entry;
    indomMemoryStore = store;
    saveIndomMemory();
  } catch (_) {}
}

function buildMemoryContext(userKey) {
  try {
    const store = loadIndomMemory();
    const entry = store[userKey];
    if (!entry || (!entry.facts?.length && !entry.summary)) return '';
    const factsText = (entry.facts || []).slice(-10).map((f) => `- ${f}`).join('\n');
    return `\n[ذاكرة indom الدائمة]\nنقاط:\n${factsText}\nملخص:\n${String(entry.summary || '').slice(-650)}`;
  } catch (_) {
    return '';
  }
}

function buildIndomSystemPrompt(customPrompt = '', memoryContext = '') {
  const base = String(customPrompt || '').trim() || DEFAULT_SYSTEM_PROMPT;
  return `${base}\n\n${INDOM_STYLE_GUIDE}${memoryContext}`;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password || ''), salt, 64).toString('hex');
}

function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const computed = crypto.scryptSync(String(password || ''), salt, 64);
  const expected = Buffer.from(String(expectedHash), 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function getAuthSecret() {
  return (process.env.AUTH_SECRET || 'indom-dev-secret-change-in-vercel').trim();
}

function signToken(payloadObj) {
  const tokenPayload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(tokenPayload).digest('base64url');
  return `${tokenPayload}.${sig}`;
}

function verifyToken(authHeader = '') {
  try {
    const raw = String(authHeader || '').replace(/^Bearer\s+/i, '').trim();
    if (!raw || !raw.includes('.')) return null;
    const [payloadB64, sig] = raw.split('.');
    const expected = crypto.createHmac('sha256', getAuthSecret()).update(payloadB64).digest('base64url');
    const a = Buffer.from(sig || '');
    const b = Buffer.from(expected || '');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function sanitizeReplyText(text) {
  if (!text) return 'لم أتمكن من توليد رد.';
  return String(text)
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]+/g, '')
    .replace(/([\u0600-\u06FF])[A-Za-z]{2,}(?=[\s\.,،؛:!؟"']|$)/g, '$1')
    .replace(/(^|[\s\.,،؛:!؟"'])[A-Za-z]{2,}([\u0600-\u06FF])/g, '$1$2')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function loadPermissionsSchema() {
  const schemaPath = path.join(__dirname, 'roles-permissions.json');
  const parsed = readJsonSafe(schemaPath, null);
  if (parsed && typeof parsed === 'object') return parsed;
  return FALLBACK_PERMISSIONS_SCHEMA;
}

function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getOwnerAccount() {
  return {
    id: 'owner-1',
    username: (process.env.OWNER_NAME || 'فرج').trim(),
    email: (process.env.OWNER_EMAIL || '').trim().toLowerCase(),
    password: process.env.OWNER_PASSWORD || '1q2w3e4r.ff',
    role: 'Owner'
  };
}

function getUsersWithStatus() {
  const owner = getOwnerAccount();
  const users = loadUsersStore();
  const logs = loadAuditLogs();

  const all = [
    {
      id: owner.id,
      username: owner.username,
      email: owner.email || 'owner@indom.local',
      role: 'Owner',
      online: false,
      lastEventAt: null
    },
    ...users.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email || '',
      role: u.role || 'Member',
      online: Boolean(u.online),
      lastEventAt: u.lastEventAt || u.createdAt || null
    }))
  ];

  for (const acc of all) {
    const lastAuthEvt = logs.find(
      (e) =>
        (e.action === 'login' || e.action === 'register' || e.action === 'logout') &&
        ((e.userId && e.userId === acc.id) ||
          (e.username && String(e.username).toLowerCase() === String(acc.username).toLowerCase()))
    );
    if (lastAuthEvt) {
      acc.online = lastAuthEvt.action !== 'logout';
      acc.lastEventAt = lastAuthEvt.at;
    }
  }
  return all;
}

async function callGroq(message, systemPrompt, history = [], memoryContext = '') {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف');

  const languageGuard =
    'التزام صارم باللغة: اكتب باللغة العربية فقط ولا تدمج حروفاً إنجليزية داخل الكلمات العربية ولا تضف أي رموز صينية أو آسيوية.';

  const messages = [
    { role: 'system', content: `${buildIndomSystemPrompt(systemPrompt, memoryContext)}\n${languageGuard}` },
    ...(Array.isArray(history) ? history.slice(-6) : []).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    })),
    { role: 'user', content: String(message || '') }
  ];

  const start = Date.now();
  const res = await fetchWithTimeout(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        messages,
        temperature: 0.35,
        frequency_penalty: 0.35,
        presence_penalty: 0.15,
        max_tokens: 900
      })
    },
    9000
  );

  if (!res.ok) throw new Error(`Groq Error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return {
    reply: sanitizeReplyText(data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.'),
    engineUsed: 'indom',
    usedMs: Date.now() - start
  };
}

async function callOpenRouter(message, systemPrompt, history = [], files = [], memoryContext = '') {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY غير مضاف');

  const model = process.env.OPENROUTER_MODEL || 'openrouter/free';
  const userContent = [{ type: 'text', text: String(message || 'حلل المرفقات وأعطني رد مفيد.') }];

  if (Array.isArray(files) && files.length > 0) {
    for (const f of files) {
      if (f && f.base64) {
        const mime = f.type || 'application/octet-stream';
        if (mime.startsWith('image/')) {
          userContent.push({ type: 'image_url', image_url: { url: `data:${mime};base64,${f.base64}` } });
        } else {
          try {
            const decodedText = Buffer.from(f.base64, 'base64').toString('utf-8');
            userContent.push({
              type: 'text',
              text: `\n[محتوى الملف المرفق: ${f.name || 'file'}]\n${decodedText.slice(0, 12000)}\n`
            });
          } catch (_) {}
        }
      }
    }
  }

  const messages = [
    { role: 'system', content: buildIndomSystemPrompt(systemPrompt, memoryContext) },
    ...(Array.isArray(history) ? history.slice(-6) : []).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    })),
    { role: 'user', content: files?.length > 0 ? userContent : String(message || '') }
  ];

  const start = Date.now();
  const res = await fetchWithTimeout(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://indom-ai.vercel.app',
        'X-Title': 'indom AI'
      },
      body: JSON.stringify({ model, messages, temperature: 0.45, max_tokens: 1100 })
    },
    14000
  );

  if (!res.ok) throw new Error(`OpenRouter Error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return {
    reply: sanitizeReplyText(data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.'),
    engineUsed: 'indom',
    usedMs: Date.now() - start
  };
}

async function indomVoiceRouter({ text, gender = 'female' }) {
  const cleanText = String(text || '')
    .replace(/[*#_`~]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .trim()
    .slice(0, 500);

  if (!cleanText) return { audioBuffer: null, fallback: 'browser', reason: 'EMPTY_TEXT' };

  const normalizedGender = gender === 'male' ? 'male' : 'female';
  if (process.env.OPENAI_API_KEY) {
    try {
      const voice = normalizedGender === 'male' ? 'onyx' : 'nova';
      const openaiRes = await fetchWithTimeout(
        'https://api.openai.com/v1/audio/speech',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
            voice,
            input: cleanText
          })
        },
        12000
      );
      if (openaiRes.ok) {
        return {
          audioBuffer: Buffer.from(await openaiRes.arrayBuffer()),
          voiceGender: normalizedGender,
          provider: 'openai'
        };
      }
    } catch (_) {}
  }

  return {
    audioBuffer: null,
    voiceGender: normalizedGender,
    fallback: 'browser',
    reason: 'NO_SERVER_TTS_PROVIDER'
  };
}

async function runIndomCoreEngine({ message, systemPrompt, history, files, memoryContext, voiceGender = 'female' }) {
  const hasFiles = Array.isArray(files) && files.length > 0;
  const textResult = hasFiles
    ? await callOpenRouter(message, systemPrompt, history, files, memoryContext)
    : await callGroq(message, systemPrompt, history, memoryContext).catch(() =>
        callOpenRouter(message, systemPrompt, history, files, memoryContext)
      );

  return {
    ...textResult,
    voice: {
      gender: voiceGender === 'male' ? 'male' : 'female',
      mode: process.env.OPENAI_API_KEY ? 'server+browser' : 'browser'
    }
  };
}

app.post('/api/auth/register', (req, res) => {
  try {
    const { username = '', email = '', password = '' } = req.body || {};
    const cleanUser = String(username).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const pass = String(password || '');

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    if (!cleanUser || !emailValid || pass.length < 6) {
      return res.status(400).json({ error: 'أدخل اسم المستخدم، بريد إلكتروني صحيح، وكلمة مرور (6 أحرف فأكثر)' });
    }

    const owner = getOwnerAccount();
    if (cleanUser.toLowerCase() === owner.username.toLowerCase() || (owner.email && cleanEmail === owner.email)) {
      return res.status(409).json({ error: 'هذا الحساب محجوز للأونر' });
    }

    const users = loadUsersStore();
    const exists = users.some(
      (u) => String(u.username || '').toLowerCase() === cleanUser.toLowerCase() || String(u.email || '').toLowerCase() === cleanEmail
    );
    if (exists) return res.status(409).json({ error: 'اسم المستخدم أو البريد مستخدم مسبقاً' });

    const salt = crypto.randomBytes(16).toString('hex');
    const now = new Date().toISOString();
    const newUser = {
      id: `user-${crypto.randomBytes(4).toString('hex')}`,
      username: cleanUser,
      email: cleanEmail,
      role: 'Member',
      online: true,
      salt,
      passwordHash: hashPassword(pass, salt),
      createdAt: now,
      lastEventAt: now
    };

    users.push(newUser);
    saveUsersStore(users);
    recordAuditEvent({ userId: newUser.id, username: newUser.username, email: newUser.email, role: 'Member', action: 'register' });

    const schema = loadPermissionsSchema();
    const token = signToken({ sub: newUser.id, username: newUser.username, email: newUser.email, role: 'Member', exp: Date.now() + 2592000000 });

    return res.status(201).json({
      id: newUser.id,
      name: newUser.username,
      username: newUser.username,
      email: newUser.email,
      role: 'Member',
      priority: schema.roles?.Member?.priority ?? 10,
      lastLogin: now,
      token
    });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ في إنشاء الحساب: ' + err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { identifier = '', password = '', guest = false } = req.body || {};
    const schema = loadPermissionsSchema();
    const now = new Date().toISOString();

    if (guest) {
      const guestId = `guest-${crypto.randomBytes(4).toString('hex')}`;
      recordAuditEvent({ userId: guestId, username: 'ضيف', email: '', role: 'Member', action: 'login' });
      const token = signToken({ sub: guestId, username: 'ضيف', email: '', role: 'Member', exp: Date.now() + 2592000000 });
      return res.json({
        id: guestId,
        name: 'ضيف',
        username: 'ضيف',
        email: '',
        role: 'Member',
        priority: schema.roles?.Member?.priority ?? 10,
        lastLogin: now,
        token
      });
    }

    const id = String(identifier).trim().toLowerCase();
    const pass = String(password || '');
    const owner = getOwnerAccount();

    const idMatchesOwner = id === owner.username.toLowerCase() || (owner.email && id === owner.email);
    if (idMatchesOwner && safeEqual(pass, owner.password)) {
      recordAuditEvent({ userId: owner.id, username: owner.username, email: owner.email, role: 'Owner', action: 'login' });
      const token = signToken({ sub: owner.id, username: owner.username, email: owner.email, role: 'Owner', exp: Date.now() + 2592000000 });
      return res.json({
        id: owner.id,
        name: owner.username,
        username: owner.username,
        email: owner.email,
        role: 'Owner',
        priority: 100,
        lastLogin: now,
        token
      });
    }

    const users = loadUsersStore();
    const matched = users.find((u) => {
      const uName = String(u.username || '').trim().toLowerCase();
      const uEmail = String(u.email || '').trim().toLowerCase();
      return id === uName || (uEmail && id === uEmail);
    });

    if (matched && verifyPassword(pass, matched.salt, matched.passwordHash)) {
      const role = schema.roles?.[matched.role] ? matched.role : 'Member';
      matched.online = true;
      matched.lastEventAt = now;
      saveUsersStore(users);
      recordAuditEvent({ userId: matched.id, username: matched.username, email: matched.email || '', role, action: 'login' });

      const token = signToken({ sub: matched.id, username: matched.username, email: matched.email || '', role, exp: Date.now() + 2592000000 });
      return res.json({
        id: matched.id,
        name: matched.username,
        username: matched.username,
        email: matched.email || '',
        role,
        priority: schema.roles?.[role]?.priority ?? 10,
        lastLogin: now,
        token
      });
    }

    return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ في تسجيل الدخول: ' + err.message });
  }
});

app.post('/api/auth/logout', (req, res) => {
  try {
    const verified = verifyToken(req.headers.authorization);
    const body = req.body || {};
    const userId = verified?.sub || body.id || 'unknown';
    const username = verified?.username || body.username || 'مستخدم';
    const email = verified?.email || body.email || '';
    const role = verified?.role || body.role || 'Member';

    if (userId !== 'owner-1') {
      const users = loadUsersStore();
      const idx = users.findIndex((u) => u.id === userId || String(u.username || '').toLowerCase() === String(username).toLowerCase());
      if (idx !== -1) {
        users[idx].online = false;
        users[idx].lastEventAt = new Date().toISOString();
        saveUsersStore(users);
      }
    }

    recordAuditEvent({ userId, username, email, role, action: 'logout' });
    return res.json({ ok: true });
  } catch (_) {
    return res.json({ ok: true });
  }
});

app.get('/api/admin/users', (req, res) => {
  const verified = verifyToken(req.headers.authorization);
  if (!verified || !['Owner', 'Admin'].includes(verified.role)) {
    return res.status(403).json({ error: 'غير مصرح' });
  }
  const q = String(req.query.q || '').trim().toLowerCase();
  let list = getUsersWithStatus();
  if (q) {
    list = list.filter(
      (u) => String(u.username || '').toLowerCase().includes(q) || String(u.email || '').toLowerCase().includes(q)
    );
  }
  return res.json({ users: list, logs: loadAuditLogs().slice(0, 80) });
});

app.post('/api/admin/set-role', (req, res) => {
  const verified = verifyToken(req.headers.authorization);
  if (!verified || verified.role !== 'Owner') {
    return res.status(403).json({ error: 'فقط الأونر يمكنه تغيير الرتب' });
  }
  const { userId, role } = req.body || {};
  if (!['Admin', 'Moderator', 'Member'].includes(role)) {
    return res.status(400).json({ error: 'رتبة غير صالحة' });
  }
  if (userId === 'owner-1') return res.status(400).json({ error: 'لا يمكن تغيير رتبة الأونر' });

  const users = loadUsersStore();
  const target = users.find((u) => u.id === userId);
  if (!target) return res.status(404).json({ error: 'المستخدم غير موجود' });

  target.role = role;
  saveUsersStore(users);
  recordAuditEvent({ userId: target.id, username: target.username, email: target.email, role, action: 'role_change' });
  return res.json({ ok: true, user: { id: target.id, username: target.username, email: target.email, role: target.role } });
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text = '', gender = 'female' } = req.body || {};
    const outcome = await indomVoiceRouter({ text, gender });
    if (outcome.audioBuffer) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(outcome.audioBuffer);
    }
    return res.status(200).json({
      ok: false,
      engine: 'indom',
      voiceGender: outcome.voiceGender,
      fallback: 'browser',
      reason: outcome.reason
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      engine: 'indom',
      fallback: 'browser',
      reason: err.message || 'TTS_ERROR'
    });
  }
});

app.get('/api/permissions', (req, res) => res.json(loadPermissionsSchema()));

app.post('/api/rbac/check', (req, res) => {
  const { role = 'Member', permission = '', customRoles = {} } = req.body || {};
  const schema = loadPermissionsSchema();
  const mergedRoles = { ...schema.roles, ...customRoles };
  const roleDef = mergedRoles[role];

  if (!roleDef) return res.json({ allowed: false, reason: 'ROLE_NOT_FOUND' });
  if (roleDef.grantAll) return res.json({ allowed: true, priority: roleDef.priority || 100 });

  const perms = roleDef.permissions || {};
  let allowed = Boolean(perms[permission]);
  if (!(permission in perms) && Array.isArray(schema.groups)) {
    for (const g of schema.groups) {
      const found = (g.permissions || []).find((p) => p.key === permission);
      if (found) {
        allowed = Boolean(found.default?.[role]);
        break;
      }
    }
  }
  return res.json({ allowed, priority: roleDef.priority || 10 });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message = '', systemPrompt = '', history = [], files = [], voiceGender = 'female' } = req.body || {};
    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!message && !hasFiles) return res.status(400).json({ error: 'الرسالة فارغة' });

    const verified = verifyToken(req.headers.authorization);
    const memoryKey = verified?.sub || 'anonymous';
    const memoryContext = buildMemoryContext(memoryKey);

    const result = await runIndomCoreEngine({
      message,
      systemPrompt,
      history,
      files,
      memoryContext,
      voiceGender
    });
    updateUserMemory(memoryKey, message || 'مرفق', result.reply);
    return res.json({ ...result, engineUsed: 'indom' });
  } catch (err) {
    return res.status(500).json({ error: 'تعذر إتمام الطلب عبر محرك indom: ' + err.message });
  }
});

app.get('/api/health', (req, res) => {
  const schema = loadPermissionsSchema();
  res.json({
    ok: true,
    engine: 'indom Core Engine',
    hasGroq: Boolean(process.env.GROQ_API_KEY),
    hasOpenRouter: Boolean(process.env.OPENROUTER_API_KEY),
    hasServerTts: Boolean(process.env.OPENAI_API_KEY),
    hasAuthConfig: true,
    permissionsCount: schema.meta?.totalPermissions || 0
  });
});

app.get('*', (req, res) => {
  const htmlPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(htmlPath)) return res.sendFile(htmlPath);
  return res.status(404).send('index.html not found');
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`indom server running on port ${PORT}`));
}

module.exports = app;
