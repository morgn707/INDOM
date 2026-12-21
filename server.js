const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));

// دالة fetch مع مهلة زمنية لتفادي التعليق
async function fetchWithTimeout(url, options, timeoutMs = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

// 1. محرك Groq (الأساسي والأسرع للنصوص)
async function callGroq(message, systemPrompt, history = [], timeoutMs = 4500) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف في Vercel');

  const messages = [
    {
      role: 'system',
      content: systemPrompt || 'أنت مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. استخدم الإيموجيات المناسبة باعتدال.'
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
        temperature: 0.6,
        max_tokens: 1024
      })
    },
    timeoutMs
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return {
    reply: data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.',
    engineUsed: 'indom Turbo ⚡',
    usedMs: Date.now() - start
  };
}

// 2. محرك OpenRouter (للصور والملفات وكخيار احتياطي سريع)
async function callOpenRouter(message, systemPrompt, history = [], files = []) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY غير مضاف في Vercel');

  const model = process.env.OPENROUTER_MODEL || 'openrouter/free';

  const userContent = [];
  userContent.push({ type: 'text', text: String(message || 'حلل المرفقات وأعطني رد مفيد.') });

  if (Array.isArray(files) && files.length > 0) {
    for (const f of files) {
      if (f && f.base64) {
        const mime = f.type || 'application/octet-stream';
        if (mime.startsWith('image/')) {
          userContent.push({
            type: 'image_url',
            image_url: { url: `data:${mime};base64,${f.base64}` }
          });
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
    {
      role: 'system',
      content: systemPrompt || 'أنت مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. استخدم الإيموجيات المناسبة باعتدال.'
    },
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
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 1500
      })
    },
    20000
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return {
    reply: data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.',
    engineUsed: 'indom Pro ✦',
    usedMs: Date.now() - start
  };
}

// مسار المحادثة الموحّد (Smart Routing)
app.post('/api/chat', async (req, res) => {
  try {
    const {
      message = '',
      systemPrompt = '',
      history = [],
      files = []
    } = req.body;

    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!message && !hasFiles) {
      return res.status(400).json({ error: 'الرسالة فارغة' });
    }

    let result;

    // إذا فيها صور أو ملفات تروح مباشرة لـ OpenRouter
    if (hasFiles) {
      result = await callOpenRouter(message, systemPrompt, history, files);
    } else {
      // للرسائل النصية: Groq أولاً بمهلة قصيرة 4.5 ثواني، ولو فشل أو تأخر يحوّل فوراً لـ OpenRouter
      try {
        result = await callGroq(message, systemPrompt, history, 4500);
      } catch (e) {
        console.error('Groq failed or timed out, falling back to OpenRouter:', e.message);
        result = await callOpenRouter(message, systemPrompt, history);
      }
    }

    return res.json(result);
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'حدث خطأ في الاتصال بالمحركات: ' + err.message });
  }
});

// فحص حالة السيرفر والمفاتيح
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mode: 'unified-turbo',
    hasGroq: Boolean(process.env.GROQ_API_KEY),
    groqModel: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
    hasOpenRouter: Boolean(process.env.OPENROUTER_API_KEY),
    openRouterModel: process.env.OPENROUTER_MODEL || 'openrouter/free'
  });
});

// تقديم واجهة الموقع
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`indom server running on port ${PORT}`));
}

module.exports = app;
