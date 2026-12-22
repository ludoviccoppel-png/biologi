// Lösenordsskydd för hela sajten (även /api). Sajten är stängd för elever tills vidare.
// Lösenordet sätts i Vercel: Settings → Environment Variables → SITE_PASSWORD (Production), sedan Redeploy.
// Saknas SITE_PASSWORD är sajten helt stängd. Ta bort den här filen för att öppna sajten igen.

export default function middleware(request) {
  const pw = process.env.SITE_PASSWORD;
  if (!pw) {
    return new Response("Sidan är stängd tills vidare.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
    });
  }
  const auth = request.headers.get("authorization") || "";
  if (auth.startsWith("Basic ")) {
    let decoded = "";
    try { decoded = atob(auth.slice(6)); } catch (e) {}
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (decoded.includes(":") && given === pw) return; // rätt lösenord → fortsätt till sidan
  }
  return new Response("Sidan är stängd tills vidare.", {
    status: 401,
    headers: {
      "www-authenticate": 'Basic realm="Biologi (stängd)", charset="UTF-8"',
      "content-type": "text/plain; charset=utf-8",
      "x-robots-tag": "noindex",
    },
  });
}
