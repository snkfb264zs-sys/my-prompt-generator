import { protectedRoute } from '../lib/protected.js';

export default protectedRoute(async (req, res) => {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;

  if (!account || !token) {
    return res.status(503).json({
      error: 'Cloudflare credentials missing'
    });
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/models/search`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    return res.status(response.ok ? 200 : 503).json({
      engine: 'Cloudflare Workers AI',
      connected: response.ok,
      status: response.status
    });
  } catch {
    return res.status(503).json({
      error: 'Cloudflare connection failed'
    });
  }
});
