import { allowRequest } from "../lib/rate-limit.js";
import { createSession } from "../lib/session.js";
import { timingSafeEqual } from "node:crypto";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    if (!(await allowRequest("login", 10, 60))) {
      return res.status(429).json({ error: "Try again in one minute" });
    }
  } catch {
    return res.status(503).json({ error: "Security unavailable" });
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

  res.setHeader("Set-Cookie",
    `aether_session=${createSession()}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`);
  return res.status(200).json({ authenticated: true });
}
