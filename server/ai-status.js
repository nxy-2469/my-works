function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export function statusHandler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.headers.origin) {
    try {
      const origin = new URL(req.headers.origin);
      if (!['http:', 'https:'].includes(origin.protocol) || origin.host !== req.headers.host) return reply(res, 403, { error: '仅允许同源请求' });
    } catch { return reply(res, 403, { error: '请求来源无效' }); }
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return reply(res, 405, { error: '请使用 GET 请求' });
  }
  let configured = false;
  if (typeof process.env.AI_API_KEY === 'string' && process.env.AI_API_KEY.trim()) {
    try {
      const endpoint = new URL(`${(process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`);
      configured = endpoint.protocol === 'https:' && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash;
    } catch { configured = false; }
  }
  return reply(res, 200, { configured });
}

export default statusHandler;
