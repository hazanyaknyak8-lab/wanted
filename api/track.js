export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const WEBHOOK_URL = "https://discord.com/api/webhooks/1580621613240680569/MnKZHYNiQpIXWzankkSVSiDBys6nQLXLjxlJQAE9XnC-aWe2NiFoizgv3RjiuesGwhoH";

  try {
    const payload = req.body;
    
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: "**Visitor Log**\n```json\n" + JSON.stringify(payload, null, 2) + "\n```"
      })
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to send' });
  }
}
