import { createHmac, timingSafeEqual } from 'node:crypto';

export function createSession() {
  const secret = process.env.AETHER_ACCESS_PASSWORD;
  if (!secret) throw new Error('Security not configured');

  const expires = Date.now() + 86400000;
  const signature = createHmac('sha256', secret)
    .update(String(expires)).digest('hex');

  return `${expires}.${signature}`;
}

export function verifySession(req) {
  const secret = process.env.AETHER_ACCESS_PASSWORD;
  if (!secret) return false;

  const token = (req.headers.cookie || '')
    .match(/(?:^|;\s*)aether_session=([^;]+)/)?.[1];

  if (!token) return false;

  const [expires, signature] = token.split('.');
  if (!expires || !signature ||
      !Number.isFinite(Number(expires)) ||
      Number(expires) <= Date.now()) return false;

  const expected = createHmac('sha256', secret)
    .update(expires).digest('hex');

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  return a.length === b.length && timingSafeEqual(a, b);
}
