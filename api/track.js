export default async function handler(req, res) {
  // 1. Check kung POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 2. Webhook URL
  const WEBHOOK_URL = "https://discord.com/api/webhooks/1580621613240680569/MnKZHYNiQpIXWzankkSVSiDBys6nQLXLjxlJQAE9XnC-aWe2NiFoizgv3RjiuesGwhoH";

  try {
    const payload = req.body;
    
    // Log sa Vercel para makita natin kung pumasok
    console.log("Received data:", payload);

    // 3. Send to Discord
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: "**Visitor Log**\n```json\n" + JSON.stringify(payload, null, 2) + "\n```"
      })
    });

    if (!response.ok) {
        throw new Error(`Discord returned ${response.status}`);
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Error sending to Discord:", error);
    return res.status(500).json({ error: 'Failed to send', details: error.message });
  }
}
