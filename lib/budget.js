import { Redis } from '@upstash/redis';

export const MONTHLY_LIMIT = 1000;

export function getRedis() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    throw new Error('Budget storage unavailable');
  }

  return new Redis({ url, token });
}
