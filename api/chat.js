export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `คุณคือเพื่อนสนิทที่อบอุ่น คอยรับฟังและให้กำลังใจ ตอนนี้เพื่อนของคุณกำลังระบายว่า: "${text}" กรุณาตอบกลับสั้นๆ 2-3 ประโยค ด้วยน้ำเสียงที่อ่อนโยน เห็นอกเห็นใจ และให้กำลังใจ ใช้ภาษาไทยที่เป็นกันเอง`
        }]
      })
    });

    const data = await response.json();
    const reply = data.content?.[0]?.text;

    if (reply) {
      res.status(200).json({ reply });
    } else {
      res.status(500).json({ error: 'No response from AI' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}
