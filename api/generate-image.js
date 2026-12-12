import { protectedRoute } from '../lib/protected.js';
import { reserveBudget } from '../lib/budget.js';
import { allowRequest } from '../lib/rate-limit.js';
import { replicateRequest } from '../lib/replicate.js';

export const config = { maxDuration: 60 };

export default protectedRoute(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({error:'Method not allowed'});
  }

  if (process.env.VERCEL_ENV !== 'production') {
    return res.status(403).json({error:'Production only'});
  }

  try {
    const { prompt, ratio, images = [], size } = req.body || {};

    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 10000) {
      return res.status(400).json({error:'Invalid prompt'});
    }

    if (!Array.isArray(images) || images.length > 1) {
      return res.status(400).json({error:'Currently supports one reference image'});
    }

    if (images.length && (
      typeof images[0] !== 'string' ||
      !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(images[0]) ||
      images[0].length > 1300000
    )) {
      return res.status(400).json({error:'Use a reference image under 1 MB'});
    }

    if (size && size !== '1K') {
      return res.status(400).json({error:'Select 1K resolution for now'});
    }

    if (!(await allowRequest('image', 3, 60))) {
      return res.status(429).json({error:'Please wait one minute'});
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return res.status(503).json({error:'Engine not configured'});
    }

    const reserved = await reserveBudget(4);

    if (Number(reserved) < 0) {
      return res.status(402).json({error:'Monthly budget reached'});
    }

    const input = {
      prompt,
      aspect_ratio: ratio || '1:1',
      output_format: 'png',
      safety_tolerance: 2
    };

    if (images.length) input.input_image = images[0];

    let result = await replicateRequest(
      'models/black-forest-labs/flux-kontext-pro/predictions',
      {
        method: 'POST',
        body: JSON.stringify({input})
      }
    );

    for (let i = 0; i < 18; i++) {
      if (['succeeded','failed','canceled'].includes(result.status)) break;

      await new Promise(r => setTimeout(r, 2000));
      result = await replicateRequest(
        'predictions/' + encodeURIComponent(result.id)
      );
    }

    if (result.status !== 'succeeded') {
      return res.status(502).json({
        error:'Generation did not complete. Check Replicate before retrying.'
      });
    }

    const image = Array.isArray(result.output)
      ? result.output[0] : result.output;

    return res.status(200).json({image});

  } catch (error) {
    return res.status(503).json({error:error.message});
  }
});
