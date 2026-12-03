// Vercel Serverless Function: POST /api/subscribe  { email }
// Forwards the signup to the shared Eden signup door on me.benoitmalige.com,
// which adds the person to Eden with the "waitlist" tag. No API key needed here.
const SIGNUP_URL = process.env.SIGNUP_URL || "https://me.benoitmalige.com/api/signup";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let email = "";
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    email = (body?.email || "").trim();
  } catch (_) {
    return res.status(400).json({ error: "Bad request" });
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }

  try {
    const r = await fetch(SIGNUP_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "waitlist" }),
    });
    if (r.ok) return res.status(200).json({ ok: true });
    const text = await r.text();
    return res.status(502).json({ error: "signup error: " + text });
  } catch (err) {
    return res.status(502).json({ error: "request failed: " + String(err) });
  }
}
