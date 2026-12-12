import { verifySession } from './session.js';

export function protectedRoute(handler) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    if (!verifySession(req)) {
      return res.status(401).json({
        error: 'Please log in to Aether AI.'
      });
    }

    return handler(req, res);
  };
}
