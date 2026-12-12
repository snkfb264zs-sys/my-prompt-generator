import { timingSafeEqual } from "node:crypto";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.AETHER_ACCESS_PASSWORD;

  if (!expected) {
    return res.status(503).json({ error: "Security not configured" });
  }

  const supplied = Buffer.from(String(req.body?.password ?? ""));
  const secret = Buffer.from(expected);

  if (supplied.length !== secret.length ||
      !timingSafeEqual(supplied, secret)) {
    return res.status(401).json({ error: "Access denied" });
  }

  return res.status(200).json({ authenticated: true });
}
