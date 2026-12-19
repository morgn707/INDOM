const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '15mb' }));

// استدعاء محرك Groq
async function callGroq(message, systemPrompt, history = []) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY غير مضاف');

  const messages = [
    { role: 'system', content: systemPrompt || 'أنت indom، مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية.' },
    ...history.slice(-10).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content
    })),
    { role: 'user', content: message }
  ];

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 2048
    })
  });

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

// استدعاء محرك Gemini
async function callGemini(message, systemPrompt, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY غير مضاف');

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents = [
    ...history.slice(-10).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    })),
    { role: 'user', parts: [{ text: message }] }
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt || 'أنت indom، مساعد ذكاء اصطناعي احترافي وسريع باللغة العربية.' }]
      },
      contents
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini Error: ${res.status} - ${err}`);
  }

  const data = await res.json();
  return {
    reply: data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم أتمكن من توليد رد.',
    engineUsed: 'Gemini'
  };
}

// مسار المحادثة الرئيسي (AI Router)
app.post('/api/chat', async (req, res) => {
  try {
    const { message, engine = 'auto', systemPrompt = '', history = [], files = [] } = req.body;
    if (!message && (!files || files.length === 0)) {
      return res.status(400).json({ error: 'الرسالة فارغة' });
    }

    const hasFiles = Array.isArray(files) && files.length > 0;
    let result;

    if (engine === 'groq') {
      try {
        result = await callGroq(message, systemPrompt, history);
      } catch (e) {
        result = await callGemini(message, systemPrompt, history);
        result.engineUsed = 'Gemini (احتياطي)';
      }
    } else if (engine === 'gemini') {
      try {
        result = await callGemini(message, systemPrompt, history);
      } catch (e) {
        result = await callGroq(message, systemPrompt, history);
        result.engineUsed = 'Groq (احتياطي)';
      }
    } else {
      // الوضع التلقائي (indom Turbo)
      if (hasFiles || message.length > 1200) {
        try {
          result = await callGemini(message, systemPrompt, history);
        } catch (e) {
          result = await callGroq(message, systemPrompt, history);
          result.engineUsed = 'Groq (احتياطي)';
        }
      } else {
        try {
          result = await callGroq(message, systemPrompt, history);
        } catch (e) {
          result = await callGemini(message, systemPrompt, history);
          result.engineUsed = 'Gemini (احتياطي)';
        }
      }
    }

    return res.json(result);
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'حدث خطأ في الاتصال بالمحركات: ' + err.message });
  }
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
