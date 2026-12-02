export default async function handler(req, res) {
  const scriptUrl = process.env.APPS_SCRIPT_URL;
  const apiKey = process.env.APPS_SCRIPT_KEY;

  if (!scriptUrl) {
    return res.status(500).json({ error: 'APPS_SCRIPT_URL not configured' });
  }

  try {
    if (req.method === 'GET') {
      const resource = req.query.resource || 'products';
      const response = await fetch(`${scriptUrl}?resource=${encodeURIComponent(resource)}`);
      const data = await response.json();
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const payload = { ...req.body, apiKey };
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to communicate with Google Drive backend' });
  }
}