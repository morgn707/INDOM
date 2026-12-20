const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));

// دالة fetch مع مهلة زمنية لتفادي التعليق
async function fetchWithTimeout(url, options, timeoutMs = 28000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// محرك Groq (الأسرع للنصوص)
async function callGroq(message, systemPrompt, history = []) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف في Vercel');

  const messages = [
    {
      role: 'system',
      content: systemPrompt || 'أنت مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. استخدم الإيموجيات المناسبة باعتدال.'
    },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    })),
    { role: 'user', content: String(message || '') }
  ];

  const res = await fetchWithTimeout(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: 1500
      })
    },
    22000
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return {
    reply: data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.',
    engineUsed: 'Groq'
  };
}

// محرك Gemini (للصور، الملفات، والتحليل العميق) - 10 ثوانٍ للنص فقط للتحويل السريع عند الضغط
async function callGemini(message, systemPrompt, history = [], files = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY غير مضاف في Vercel');

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const userParts = [];
  if (Array.isArray(files) && files.length > 0) {
    for (const f of files) {
      if (f && f.base64) {
        const mime = f.type || 'application/octet-stream';
        if (
          mime.startsWith('image/') ||
          mime.startsWith('video/') ||
          mime.startsWith('audio/') ||
          mime === 'application/pdf'
        ) {
          userParts.push({ inlineData: { mimeType: mime, data: f.base64 } });
        } else {
          try {
            const decodedText = Buffer.from(f.base64, 'base64').toString('utf-8');
            userParts.push({
              text: `\n[محتوى الملف المرفق: ${f.name || 'file'}]\n${decodedText.slice(0, 15000)}\n`
            });
          } catch (_) {}
        }
      }
    }
  }

  userParts.push({ text: String(message || 'حلل المرفقات وأعطني رد مفيد.') });

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }]
    })),
    { role: 'user', parts: userParts }
  ];

  const payload = {
    systemInstruction: {
      parts: [
        {
          text: systemPrompt || 'أنت مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. استخدم الإيموجيات المناسبة باعتدال.'
        }
      ]
    },
    contents
  };

  let lastError = null;
  const maxAttempts = files.length > 0 ? 2 : 1; // إعادة محاولة فقط للصور/الملفات
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        },
        files.length > 0 ? 25000 : 10000 // 10 ثوانٍ فقط للنص، و25 ثانية للصور
      );

      if (res.ok) {
        const data = await res.json();
        return {
          reply: data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم أتمكن من توليد رد.',
          engineUsed: 'Gemini'
        };
      }

      const errText = await res.text();
      lastError = new Error(`Gemini Error ${res.status}: ${errText}`);

      if ((res.status === 503 || res.status === 429) && attempt < maxAttempts) {
        await sleep(1000);
        continue;
      }
      throw lastError;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await sleep(1000);
        continue;
      }
    }
  }

  throw lastError || new Error('تعذر الاتصال بمحرك Gemini حالياً');
}

// مسار المحادثة الرئيسي
app.post('/api/chat', async (req, res) => {
  try {
    const {
      message = '',
      engine = 'auto',
      systemPrompt = '',
      history = [],
      files = []
    } = req.body;

    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!message && !hasFiles) {
      return res.status(400).json({ error: 'الرسالة فارغة' });
    }

    let result;

    if (hasFiles) {
      try {
        result = await callGemini(message, systemPrompt, history, files);
      } catch (err) {
        return res.status(503).json({
          error: 'محرك تحليل الصور عليه ضغط مؤقت الآن (503). انتظر لحظات وجرّب إعادة الإرسال.'
        });
      }
    } else if (engine === 'gemini') {
      try {
        result = await callGemini(message, systemPrompt, history);
      } catch (_) {
        result = await callGroq(message, systemPrompt, history);
      }
    } else {
      try {
        result = await callGroq(message, systemPrompt, history);
      } catch (_) {
        result = await callGemini(message, systemPrompt, history);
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
    hasGroq: Boolean(process.env.GROQ_API_KEY),
    hasGemini: Boolean(process.env.GEMINI_API_KEY)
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
