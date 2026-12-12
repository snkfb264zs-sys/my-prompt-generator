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

export async function reserveBudget(cents) {
  if (!Number.isSafeInteger(cents) || cents <= 0) {
    throw new Error('Invalid generation cost');
  }

  const redis = getRedis();
  const month = new Date().toISOString().slice(0, 7);
  const key = `aether:budget:${month}`;

  return redis.eval(`
    local spent = tonumber(redis.call('GET', KEYS[1]) or '0')
    local cost = tonumber(ARGV[1])
    local limit = tonumber(ARGV[2])
    if spent + cost > limit then
      return -1
    end
    return redis.call('INCRBY', KEYS[1], cost)
  `, [key], [cents, MONTHLY_LIMIT]);
}
