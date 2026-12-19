const express = require('express');
const path = require('path');

const app = express();
// زيادة حد البيانات لاستقبال الصور المضغوطة والملفات بسلاسة
app.use(express.json({ limit: '10mb' }));

// دالة fetch مع مهلة زمنية مناسبة
async function fetchWithTimeout(url, options, timeoutMs = 28000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

// دالة انتظار صغيرة لإعادة المحاولة عند خطأ 503
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 1. محرك Groq (الأسرع والأكثر استقراراً للنصوص)
async function callGroq(message, systemPrompt, history = []) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف في Vercel');

  const messages = [
    {
      role: 'system',
      content: systemPrompt || 'أنت مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية. استخدم الإيموجيات المناسبة باعتدال.'
    },
    ...history.slice(-8).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    })),
    { role: 'user', content: String(message || '') }
  ];

  const res = await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 1500
    })
  }, 20000);

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq Error: ${res.status} - ${err}`);
  }

  const data = await res.json();
  return {
    reply: data.choices?.[0]?.message?.content || 'لم أتمكن من توليد رد.',
    engineUsed: 'Groq'
  };
}

// 2. محرك Gemini (للصور، الملفات، والتحليل العميق) مع إعادة محاولة تلقائية عند 503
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
    ...history.slice(-8).map(m => ({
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
  // محاولتان تلقائيتان لتجاوز ضغط 503 المؤقت
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 28000);

      if (res.ok) {
        const data = await res.json();
        return {
          reply: data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم أتمكن من توليد رد.',
          engineUsed: 'Gemini'
        };
      }

      const errText = await res.text();
      lastError = new Error(`Gemini Error: ${res.status} - ${errText}`);

      // إذا كان الخطأ 503 (ضغط مؤقت) أو 429، انتظر ثانية ونصف ثم أعد المحاولة
      if ((res.status === 503 || res.status === 429) && attempt === 1) {
        await sleep(1500);
        continue;
      }
      throw lastError;
    } catch (err) {
      lastError = err;
      if (attempt === 1) {
        await sleep(1000);
        continue;
      }
    }
  }

  throw lastError || new Error('تعذر الاتصال بمحرك Gemini حالياً');
}

// 3. مسار المحادثة الرئيسي (AI Router)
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

    // إذا فيه صور أو ملفات -> إجباري يروح لـ Gemini
    if (hasFiles) {
      try {
        result = await callGemini(message, systemPrompt, history, files);
      } catch (err) {
        return res.status(503).json({
          error: 'محرك تحليل الصور عليه ضغط مؤقت الآن (503). انتظر لحظات وجرّب إعادة إرسال الصورة.'
        });
      }
    }
    // إذا المستخدم مختار Gemini يدوياً
    else if (engine === 'gemini') {
      try {
        result = await callGemini(message, systemPrompt, history);
      } catch (e) {
        // تحويل احتياطي تلقائي لـ Groq عند ضغط 503 عشان ما يوقف الشات
        result = await callGroq(message, systemPrompt, history);
      }
    }
    // الوضع التلقائي (auto) أو Groq -> يرسل مباشرة لـ Groq للسرعة القصوى
    else {
      try {
        result = await callGroq(message, systemPrompt, history);
      } catch (e) {
        result = await callGemini(message, systemPrompt, history);
      }
    }

    return res.json(result);
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'حدث خطأ في الاتصال بالمحركات: ' + err.message });
  }
});

// فحص سريع للتأكد أن السيرفر يعمل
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
