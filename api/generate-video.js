import { protectedRoute } from '../lib/protected.js';

export default protectedRoute(async (req, res) => {
  return res.status(503).json({
    error: 'Video engine not activated yet.'
  });
});
