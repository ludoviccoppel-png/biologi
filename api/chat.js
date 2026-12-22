// Vercel serverless function — proxies requests to Anthropic API
// API-nyckeln läses från Vercels miljövariabel ANTHROPIC_API_KEY

// Andra webbplatser som får anropa funktionen (CORS). no-9c på GitHub Pages använder samma AI-bedömning.
const ALLOWED_ORIGINS = ["https://ludoviccoppel-png.github.io"];

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  // Tillåt bara POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // AI-bedömningen är pausad tills kommunen gett besked. Sätt AI_PAUSED = false för att slå på igen.
  const AI_PAUSED = true;
  if (AI_PAUSED) {
    return res.status(503).json({ error: "AI-bedömningen är pausad tills vidare." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured on server" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
