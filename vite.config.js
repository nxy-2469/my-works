import { defineConfig, loadEnv } from 'vite';
import { handler } from './server/ai-layout.js';
import { statusHandler } from './server/ai-status.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'AI_');
  for (const name of ['AI_API_KEY', 'AI_BASE_URL', 'AI_MODEL']) {
    if (process.env[name] === undefined && env[name] !== undefined) process.env[name] = env[name];
  }
  const middleware = (req, res, next) => {
    const path = req.url?.split('?')[0];
    if (path === '/api/ai/status') {
      Promise.resolve(statusHandler(req, res)).catch(() => {
        if (res.writableEnded) return;
        res.statusCode = 500;
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: '暂时无法确认 AI 服务状态' }));
      });
      return;
    }
    if (path !== '/api/ai/layout') return next();
    Promise.resolve(handler(req, res)).catch(() => {
      if (res.writableEnded) return;
      res.statusCode = 500;
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: '服务暂时不可用，请稍后重试' }));
    });
  };
  return {
    plugins: [{
      name: 'private-album-ai',
      configureServer(server) { server.middlewares.use(middleware); },
      configurePreviewServer(server) { server.middlewares.use(middleware); }
    }]
  };
});
