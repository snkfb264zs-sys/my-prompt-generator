import { protectedRoute } from '../lib/protected.js';
import { reserveBudget } from '../lib/budget.js';

export default protectedRoute(async (req, res) => {
  try {
    const result = await reserveBudget(1001);
    return res.json({
      budgetProtected: Number(result) === -1
    });
  } catch {
    return res.status(503).json({
      error: 'Budget test failed'
    });
  }
});
