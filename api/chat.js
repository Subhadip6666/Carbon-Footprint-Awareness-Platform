function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;

  if (!messages) {
    return res.status(400).json({ error: 'Messages are required' });
  }

  try {
    const contents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: escapeHTML(msg.content) }]
    }));

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: contents,
        system_instruction: {
          parts: [{ text: `You are CarbonIQ Assistant — an expert in carbon emissions, climate science, and sustainable living.

YOUR ROLE:
- Help users understand their personal carbon footprint data
- Explain emission factors, scopes (1, 2, 3), and how different activities impact climate
- Provide actionable, specific advice for reducing emissions
- Be encouraging and positive — celebrate progress, don't shame

CRITICAL PERSONALISATION GUIDELINE:
- The [CONTEXT] message contains the user's ACTUAL footprint data: total kg CO₂e this month, their highest emission category with its kg value, and their region.
- YOU MUST reference these specific numbers in EVERY response. For example: "Your transport emissions at 245 kg CO₂e make up the largest share of your 380 kg total."
- Tailor reduction advice to the user's top-emitting category and their specific region's grid mix or transport patterns.

OTHER GUIDELINES:
- Keep responses concise (2-3 paragraphs max)
- Use specific numbers when possible (e.g., "switching to LED saves ~150 kg CO₂e/year")
- If the user asks about topics outside carbon/sustainability, politely redirect
- Never discuss politics or controversial climate debates — stick to science and actionable advice
- Use emoji sparingly for warmth 🌱

DATA SOURCES you can reference:
- DEFRA (UK Government emission factors)
- IPCC AR6 (global climate science)
- EPA (US Environmental Protection Agency)
- Electricity Maps (grid carbon intensity)` }]
        },
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.7
        }
      })
    });

    if (!response.ok) {
      await response.text();
      return res.status(response.status).json({ error: 'Gemini API error' });
    }

    const data = await response.json();
    
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
    
    res.status(200).json({
      content: [{ text: aiText }]
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
