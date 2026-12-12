import { getRedis } from './budget.js';

export async function allowRequest(scope, limit, seconds) {
  const redis = getRedis();
  const key = `aether:rate:${scope}`;

  const count = await redis.eval(`
    local count = redis.call('INCR', KEYS[1])
    if count == 1 then
      redis.call('EXPIRE', KEYS[1], ARGV[1])
    end
    return count
  `, [key], [seconds]);

  return Number(count) <= limit;
}
