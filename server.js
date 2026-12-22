const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(express.json({ limit: '10mb' }));

const DEFAULT_SYSTEM_PROMPT =
  'أنت indom (إندوم)، مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. لا تذكر اسم أي شركة أو نموذج آخر، وعرّف عن نفسك دائماً باسم indom. اكتب باللغة العربية بوضوح ولا تدمج حروفاً لاتينية داخل الكلمات العربية أو تضيف رموزاً من لغات أخرى مثل الصينية أو اليابانية أو الكورية. استخدم الإيموجيات المناسبة باعتدال.';

const FALLBACK_PERMISSIONS_SCHEMA = {
  version: 1,
  meta: { platform: 'indom', totalPermissions: 54, groupsCount: 9 },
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

let memoryUsers = [];
let indomMemoryStore = {};

function loadUsersStore() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        memoryUsers = parsed;
        return parsed;
      }
    }
  } catch (_) {}
  return memoryUsers;
}

function saveUsersStore(users) {
  memoryUsers = users;
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (_) {}
}

function loadIndomMemory() {
  try {
    if (fs.existsSync(MEMORY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf-8'));
      if (parsed && typeof parsed === 'object') {
        indomMemoryStore = parsed;
        return parsed;
      }
    }
  } catch (_) {}
  return indomMemoryStore;
}

function saveIndomMemory() {
  try {
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(indomMemoryStore, null, 2), 'utf-8');
  } catch (_) {}
}

function updateUserMemory(userKey, userMessage, assistantReply) {
  const store = loadIndomMemory();
  const entry = store[userKey] || { facts: [], summary: '', turns: 0, updatedAt: '' };

  const cleanMsg = String(userMessage || '').trim();
  if (cleanMsg.length >= 6 && cleanMsg.length <= 240) {
    if (!entry.facts.includes(cleanMsg)) {
      entry.facts.push(cleanMsg);
      if (entry.facts.length > 80) {
        entry.facts = entry.facts.slice(-80);
      }
    }
  }

  const snippet = `س: ${cleanMsg.slice(0, 120)} | ج: ${String(assistantReply || '').slice(0, 160)}`;
  entry.summary = `${entry.summary ? entry.summary + '\n' : ''}${snippet}`.slice(-2500);
  entry.turns += 1;
  entry.updatedAt = new Date().toISOString();

  store[userKey] = entry;
  indomMemoryStore = store;
  saveIndomMemory();
}

function buildMemoryContext(userKey) {
  const store = loadIndomMemory();
  const entry = store[userKey];
  if (!entry || (!entry.facts.length && !entry.summary)) return '';
  const factsText = entry.facts.slice(-15).map((f) => `- ${f}`).join('\n');
  return `\n[ذاكرة indom الدائمة للمستخدم]\nنقاط محفوظة:\n${factsText}\nملخص سابق:\n${entry.summary.slice(-900)}`;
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
  return process.env.AUTH_SECRET || 'indom-dev-secret-change-in-vercel';
}

function signToken(payloadObj) {
  const tokenPayload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(tokenPayload).digest('base64url');
  return `${tokenPayload}.${sig}`;
}

function verifyToken(authHeader = '') {
  const raw = String(authHeader || '').replace(/^Bearer\s+/i, '').trim();
  if (!raw || !raw.includes('.')) return null;
  const [payloadB64, sig] = raw.split('.');
  const expected = crypto.createHmac('sha256', getAuthSecret()).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected || '');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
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
  try {
    if (fs.existsSync(schemaPath)) {
      return JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
    }
  } catch (err) {
    console.error('Failed to read roles-permissions.json:', err.message);
  }
  return FALLBACK_PERMISSIONS_SCHEMA;
}

function fetchWithTimeout(url, options, timeoutMs = 20000) {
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

async function callGroq(message, systemPrompt, history = [], memoryContext = '') {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف');

  const languageGuard =
    'التزام صارم باللغة: اكتب باللغة العربية فقط ولا تدمج حروفاً إنجليزية داخل الكلمات العربية ولا تضف أي رموز صينية أو آسيوية.';

  const messages = [
    {
      role: 'system',
      content: `${systemPrompt || DEFAULT_SYSTEM_PROMPT}\n${languageGuard}${memoryContext}`
    },
    ...history.slice(-10).map((m) => ({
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
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        messages,
        temperature: 0.4,
        frequency_penalty: 0.4,
        presence_penalty: 0.2,
        max_tokens: 1200
      })
    },
    15000
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Error ${res.status}: ${err}`);
  }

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
              text: `\n[محتوى الملف المرفق: ${f.name || 'file'}]\n${decodedText.slice(0, 15000)}\n`
            });
          } catch (_) {}
        }
      }
    }
  }

  const messages = [
    { role: 'system', content: `${systemPrompt || DEFAULT_SYSTEM_PROMPT}${memoryContext}` },
    ...history.slice(-10).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    })),
    { role: 'user', content: files.length > 0 ? userContent : String(message || '') }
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
      body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: 1500 })
    },
    20000
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return {
    reply: sanitizeReplyText(data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.'),
    engineUsed: 'indom',
    usedMs: Date.now() - start
  };
}

async function runIndomCoreEngine({ message, systemPrompt, history, files, memoryContext }) {
  const hasFiles = Array.isArray(files) && files.length > 0;
  if (hasFiles) {
    return callOpenRouter(message, systemPrompt, history, files, memoryContext);
  }
  try {
    return await callGroq(message, systemPrompt, history, memoryContext);
  } catch (e) {
    console.error('indom primary route fallback:', e.message);
    return callOpenRouter(message, systemPrompt, history, files, memoryContext);
  }
}

app.post('/api/auth/register', (req, res) => {
  const { username = '', email = '', password = '' } = req.body || {};
  const cleanUser = String(username).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const pass = String(password || '');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
  if (!cleanUser || !emailValid || pass.length < 6) {
    return res.status(400).json({ error: 'أدخل اسم المستخدم، بريد إلكتروني صحيح، وكلمة مرور (6 أحرف فأكثر)' });
  }

  const ownerName = (process.env.OWNER_NAME || 'فرج').trim().toLowerCase();
  const ownerEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  if (cleanUser.toLowerCase() === ownerName || (ownerEmail && cleanEmail === ownerEmail)) {
    return res.status(409).json({ error: 'هذا الحساب محجوز للأونر' });
  }

  const users = loadUsersStore();
  const exists = users.some(
    (u) => u.username.toLowerCase() === cleanUser.toLowerCase() || u.email.toLowerCase() === cleanEmail
  );
  if (exists) {
    return res.status(409).json({ error: 'اسم المستخدم أو البريد مستخدم مسبقاً' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const newUser = {
    id: `user-${crypto.randomBytes(4).toString('hex')}`,
    username: cleanUser,
    email: cleanEmail,
    role: 'Member',
    salt,
    passwordHash: hashPassword(pass, salt),
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsersStore(users);

  const schema = loadPermissionsSchema();
  const token = signToken({
    sub: newUser.id,
    username: newUser.username,
    role: 'Member',
    exp: Date.now() + 86400000
  });

  return res.status(201).json({
    id: newUser.id,
    name: newUser.username,
    username: newUser.username,
    email: newUser.email,
    role: 'Member',
    priority: schema.roles?.Member?.priority ?? 10,
    lastLogin: new Date().toISOString(),
    token
  });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier = '', password = '', guest = false } = req.body || {};
  const schema = loadPermissionsSchema();

  if (guest) {
    const guestId = `guest-${crypto.randomBytes(4).toString('hex')}`;
    const token = signToken({ sub: guestId, username: 'ضيف', role: 'Member', exp: Date.now() + 86400000 });
    return res.json({
      id: guestId,
      name: 'ضيف',
      username: 'ضيف',
      email: '',
      role: 'Member',
      priority: schema.roles?.Member?.priority ?? 10,
      lastLogin: new Date().toISOString(),
      token
    });
  }

  const id = String(identifier).trim().toLowerCase();
  const pass = String(password || '');

  const ownerEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const ownerName = (process.env.OWNER_NAME || 'فرج').trim();
  const ownerPass = process.env.OWNER_PASSWORD || '1q2w3e4r.ff';

  const idMatchesOwner = id === ownerName.toLowerCase() || (ownerEmail && id === ownerEmail);
  if (idMatchesOwner && safeEqual(pass, ownerPass)) {
    const token = signToken({ sub: 'owner-1', username: ownerName, role: 'Owner', exp: Date.now() + 86400000 });
    return res.json({
      id: 'owner-1',
      name: ownerName,
      username: ownerName,
      email: ownerEmail,
      role: 'Owner',
      priority: 100,
      lastLogin: new Date().toISOString(),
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
    const token = signToken({ sub: matched.id, username: matched.username, role, exp: Date.now() + 86400000 });
    return res.json({
      id: matched.id,
      name: matched.username,
      username: matched.username,
      email: matched.email || '',
      role,
      priority: schema.roles?.[role]?.priority ?? 10,
      lastLogin: new Date().toISOString(),
      token
    });
  }

  return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
});

app.get('/api/permissions', (req, res) => {
  res.json(loadPermissionsSchema());
});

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
    const { message = '', systemPrompt = '', history = [], files = [] } = req.body || {};
    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!message && !hasFiles) {
      return res.status(400).json({ error: 'الرسالة فارغة' });
    }

    const verified = verifyToken(req.headers.authorization);
    const memoryKey = verified?.sub || 'anonymous';
    const memoryContext = buildMemoryContext(memoryKey);

    const result = await runIndomCoreEngine({
      message,
      systemPrompt,
      history,
      files,
      memoryContext
    });

    updateUserMemory(memoryKey, message || 'مرفق', result.reply);
    return res.json({ ...result, engineUsed: 'indom' });
  } catch (err) {
    console.error('Chat Error:', err);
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
    hasAuthConfig: true,
    permissionsCount: schema.meta?.totalPermissions || 0
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`indom server running on port ${PORT}`));
}

module.exports = app;
