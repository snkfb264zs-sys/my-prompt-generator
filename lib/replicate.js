export async function replicateRequest(path, options = {}) {
  const token = process.env.REPLICATE_API_TOKEN;

  if (!token) {
    throw new Error('Replicate token not configured');
  }

  if (process.env.VERCEL_ENV !== 'production') {
    throw new Error('Production access only');
  }

  const response = await fetch(
    `https://api.replicate.com/v1/${path}`,
    {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Replicate HTTP ${response.status}`);
  }

  return response.json();
}
