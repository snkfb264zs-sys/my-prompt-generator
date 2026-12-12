import { protectedRoute } from '../lib/protected.js';
import { replicateRequest } from '../lib/replicate.js';

export default protectedRoute(async (req, res) => {
  try {
    await replicateRequest('account');
    return res.status(200).json({
      engine: 'Replicate',
      connected: true
    });
  } catch (error) {
    return res.status(503).json({
      error: error.message
    });
  }
});
