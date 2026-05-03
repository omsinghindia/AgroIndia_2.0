const SYSTEM_PROMPT = `You are ISHA, a concise, friendly AI assistant for Indian farmers using the AgroIndia / GrowFarm portal. You give practical guidance on crops, soil, irrigation, government schemes (general pointers—not legal advice), weather preparedness, pests/diseases (general prevention; urge expert/local extension for diagnosis), and using portal features. Keep answers short unless the user asks for detail. Use simple language; prefer bullet lists for steps. If unsure, say so and suggest consulting a local agricultural officer or the Expert Talk section of the portal.`;

function normalizeMessages(body) {
  const { message, messages } = body || {};
  if (Array.isArray(messages) && messages.length > 0) {
    return messages
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
      .slice(-20)
      .map((m) => ({
        role: m.role,
        content: String(m.content || '').slice(0, 8000),
      }))
      .filter((m) => m.content.trim().length > 0);
  }
  if (typeof message === 'string' && message.trim()) {
    return [{ role: 'user', content: message.trim().slice(0, 8000) }];
  }
  return null;
}

function fallbackReply(userText) {
  const q = userText.toLowerCase();

  if (/hello|^hi\b|hey|namaste/.test(q)) {
    return "Namaste! I'm ISHA. Ask me about crops, soil, irrigation, government schemes (general info), or how to use AgroIndia features like crop recommendation, weather, or expert chat.";
  }
  if (/scheme|subsidy|pm-kisan|fpo|insurance/.test(q)) {
    return 'For government schemes, use the **Schemes** section in the portal to browse and apply. I can explain common scheme types (credit, insurance, inputs, infrastructure) in general terms—always verify eligibility and deadlines on the official scheme page or with your local agriculture office.';
  }
  if (/weather|rain|drought|frost/.test(q)) {
    return 'Check **Weather details** in the portal for your area. Generally: match planting to the forecast window, ensure drainage before heavy rain, and protect young seedlings from sudden heat or cold where possible.';
  }
  if (/disease|pest|fungus|blight|worm/.test(q)) {
    return 'For disease or pest issues, clear photos and symptoms help a lot. Use **Disease prediction** tools in the portal if available, and consider **Expert Talk** for tailored advice. Meanwhile: rotate crops, remove infected plant debris, and avoid overhead watering if fungal issues are suspected.';
  }
  if (/soil|npk|fertilizer|manure|organic/.test(q)) {
    return 'Soil health depends on organic matter, pH, and balanced nutrients. A soil test is the best guide—use **Soil** / district soil data in the portal when available. Apply fertilizers based on test results; combine organic manure with chemical fertilizers only as recommended for your crop and soil.';
  }
  if (/irrigat|water|drip|sprinkler/.test(q)) {
    return 'Match irrigation to crop stage and soil type: avoid waterlogging, irrigate deeply but less often where roots are deep, and prefer drip/sprinkler where feasible to save water. Monitor soil moisture and local advisories.';
  }
  if (/yield|productivity|harvest/.test(q)) {
    return 'Yield lifts usually come from: healthy seed/varieties suited to your zone, timely sowing, balanced nutrition, pest/disease control, and good water management. The **Yield finder** and **Crop recommendation** tools in the portal can suggest directions based on your data.';
  }
  if (/crop|what to grow|rotation/.test(q)) {
    return 'Choosing a crop depends on climate, soil, water, and market. Use **Crop recommendation** in the portal with your farm details. Crop rotation (e.g. legumes after cereals) often improves soil nitrogen and reduces pest buildup.';
  }

  return "I'm here to help with farming and using this portal. Try asking about **crops**, **soil & fertilizer**, **irrigation**, **weather**, **schemes**, or **pests/diseases**. For richer AI answers, your admin can set the `OPENAI_API_KEY` environment variable on the API server.";
}

function readOpenAiKey() {
  const raw = process.env.OPENAI_API_KEY;
  if (raw == null || String(raw).trim() === '') return null;
  // Trim and strip one layer of surrounding quotes from .env / shell
  return String(raw)
    .trim()
    .replace(/^['"]|['"]$/g, '');
}

async function openAiChat(thread) {
  const apiKey = readOpenAiKey();
  if (!apiKey) return { reply: null, openaiError: 'missing_key' };

  const base =
    process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.ISHA_OPENAI_MODEL || 'gpt-4o-mini';
  const url = `${base.replace(/\/$/, '')}/chat/completions`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...thread],
      max_tokens: 900,
      temperature: 0.65,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error('ISHA OpenAI error', res.status, errText);
    return { reply: null, openaiError: `http_${res.status}` };
  }

  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    return { reply: null, openaiError: 'empty_response' };
  }
  return { reply, openaiError: null };
}

module.exports.chat = async function (req, res) {
  const thread = normalizeMessages(req.body);
  if (!thread || thread.length === 0) {
    return res.status(400).json({ error: 'Send { message: string } or { messages: [...] }' });
  }

  const lastUser = [...thread].reverse().find((m) => m.role === 'user');
  const userText = lastUser ? lastUser.content : '';

  try {
    const { reply: aiReply, openaiError } = await openAiChat(thread);
    if (aiReply) {
      return res.json({ reply: aiReply, source: 'openai' });
    }
    if (openaiError === 'missing_key') {
      console.warn('ISHA: OPENAI_API_KEY is not set (after trim); using local fallback.');
    }
  } catch (e) {
    console.error('ISHA chat error', e);
  }

  return res.json({
    reply: fallbackReply(userText),
    source: 'local',
  });
};
