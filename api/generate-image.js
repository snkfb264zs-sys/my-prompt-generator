import { protectedRoute } from '../lib/protected.js';
import { allowRequest } from '../lib/rate-limit.js';

export const config = { maxDuration: 60 };

export default protectedRoute(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({error:'Method not allowed'});
  }

  try {
    const { prompt, images = [] } = req.body || {};

    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 4000) {
      return res.status(400).json({error:'Invalid prompt'});
    }

    if (images.length) {
      return res.status(400).json({
        error:'Free model currently supports text-to-image only.'
      });
    }

    if (!(await allowRequest('free-image', 3, 60))) {
      return res.status(429).json({error:'Please wait one minute'});
    }

    const account = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;

    if (!account || !token || process.env.VERCEL_ENV !== 'production') {
      return res.status(503).json({error:'Engine unavailable'});
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method:'POST',
        headers:{
          Authorization:`Bearer ${token}`,
          'Content-Type':'application/json'
        },
        body:JSON.stringify({prompt,steps:4})
      }
    );

    const data = await response.json();

    if (!response.ok || !data.result?.image) {
      return res.status(502).json({
        error:'Free generation unavailable: HTTP ' + response.status
      });
    }

    return res.json({
      image:'data:image/jpeg;base64,' + data.result.image
    });

  } catch {
    return res.status(503).json({error:'Free engine unavailable'});
  }
});
