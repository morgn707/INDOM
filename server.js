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
      const raw = fs.readFileSync(schemaPath, 'utf-8');
      return JSON.parse(raw);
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

async function callGroq(message, systemPrompt, history = []) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف في Vercel');

  const languageGuard =
    'التزام صارم باللغة: اكتب باللغة العربية فقط (أو مصطلحات تقنية شائعة منفصلة عند الضرورة فقط)، ولا تدمج حروفاً إنجليزية داخل الكلمات العربية ولا تضف أي رموز صينية أو آسيوية.';

  const messages = [
    {
      role: 'system',
      content: `${systemPrompt || DEFAULT_SYSTEM_PROMPT}\n${languageGuard}`
    },
    ...history.slice(-6).map((m) => ({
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
        max_tokens: 1024
      })
    },
    15000
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const rawReply = data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.';
  return {
    reply: sanitizeReplyText(rawReply),
    engineUsed: 'Groq 🚀',
    usedMs: Date.now() - start
  };
}

async function callOpenRouter(message, systemPrompt, history = [], files = []) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY غير مضاف في Vercel');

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
    { role: 'system', content: systemPrompt || DEFAULT_SYSTEM_PROMPT },
    ...history.slice(-6).map((m) => ({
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
  const rawReply = data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.';
  return {
    reply: sanitizeReplyText(rawReply),
    engineUsed: 'OpenRouter ✦',
    usedMs: Date.now() - start
  };
}

app.post('/api/auth/login', (req, res) => {
  const { identifier = '', password = '' } = req.body || {};
  const id = String(identifier).trim().toLowerCase();

  const ownerEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const ownerName = (process.env.OWNER_NAME || 'فرج').trim();
  const ownerPass = process.env.OWNER_PASSWORD || '';
  const authSecret = process.env.AUTH_SECRET || '';

  if (!ownerEmail || !ownerPass || !authSecret) {
    return res.status(503).json({ error: 'إعدادات الدخول غير مهيأة في السيرفر' });
  }

  const idMatches = id === ownerEmail || id === ownerName.toLowerCase();
  if (!idMatches || !safeEqual(password, ownerPass)) {
    return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
  }

  const tokenPayload = Buffer.from(
    JSON.stringify({ sub: ownerEmail, role: 'Owner', exp: Date.now() + 86400000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', authSecret).update(tokenPayload).digest('base64url');

  return res.json({
    id: 'owner-1',
    name: ownerName,
    email: ownerEmail,
    role: 'Owner',
    priority: 100,
    lastLogin: new Date().toISOString(),
    token: `${tokenPayload}.${sig}`
  });
});

app.get('/api/permissions', (req, res) => {
  res.json(loadPermissionsSchema());
});

app.post('/api/rbac/check', (req, res) => {
  const { role = 'Member', permission = '', customRoles = {} } = req.body || {};
  const schema = loadPermissionsSchema();
  const mergedRoles = { ...schema.roles, ...customRoles };
  const roleDef = mergedRoles[role];

  if (!roleDef) {
    return res.json({ allowed: false, reason: 'ROLE_NOT_FOUND' });
  }
  if (roleDef.grantAll) {
    return res.json({ allowed: true, priority: roleDef.priority || 100 });
  }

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
    const { message = '', engine = 'groq', systemPrompt = '', history = [], files = [] } = req.body || {};
    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!message && !hasFiles) {
      return res.status(400).json({ error: 'الرسالة فارغة' });
    }

    let result;
    if (hasFiles) {
      result = await callOpenRouter(message, systemPrompt, history, files);
    } else if (engine === 'openrouter' || engine === 'gemini') {
      try {
        result = await callOpenRouter(message, systemPrompt, history);
      } catch (e) {
        console.error('OpenRouter failed, falling back to Groq:', e.message);
        result = await callGroq(message, systemPrompt, history);
      }
    } else {
      try {
        result = await callGroq(message, systemPrompt, history);
      } catch (e) {
        console.error('Groq failed, falling back to OpenRouter:', e.message);
        result = await callOpenRouter(message, systemPrompt, history);
      }
    }

    return res.json(result);
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'حدث خطأ في الاتصال بالمحركات: ' + err.message });
  }
});

app.get('/api/health', (req, res) => {
  const schema = loadPermissionsSchema();
  res.json({
    ok: true,
    hasGroq: Boolean(process.env.GROQ_API_KEY),
    groqModel: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
    hasOpenRouter: Boolean(process.env.OPENROUTER_API_KEY),
    openRouterModel: process.env.OPENROUTER_MODEL || 'openrouter/free',
    hasAuthConfig: Boolean(process.env.OWNER_EMAIL && process.env.OWNER_PASSWORD && process.env.AUTH_SECRET),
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
