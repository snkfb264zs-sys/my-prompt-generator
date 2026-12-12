import { protectedRoute } from '../lib/protected.js';
import { getRedis, MONTHLY_LIMIT } from '../lib/budget.js';

export default protectedRoute(async (req, res) => {
  try {
    const month = new Date().toISOString().slice(0, 7);
    const spent = Number(await getRedis().get(
      `aether:budget:${month}`
    ) || 0);

    return res.status(200).json({
      connected: true,
      monthlyBudget: MONTHLY_LIMIT / 100,
      reserved: spent / 100,
      remaining: Math.max(0, MONTHLY_LIMIT - spent) / 100
    });
  } catch {
    return res.status(503).json({
      error: 'Budget storage unavailable'
    });
  }
});
