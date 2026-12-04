import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleAiGenerate,
  handleAiQuota,
  handleContact,
  handleRobots,
  handleSitemap,
} from './server/apiHandlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/ads.txt', (_req: Request, res: Response) => {
    const adsPath = path.join(__dirname, 'public', 'ads.txt');
    res.type('text/plain').sendFile(adsPath);
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    handleRobots(req, res);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    handleSitemap(req, res);
  });

  app.get('/api/ai/quota', (req: Request, res: Response) => {
    handleAiQuota(req, res);
  });

  app.post('/api/ai/generate', async (req: Request, res: Response) => {
    await handleAiGenerate(req, res);
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    await handleContact(req, res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CraftMargin server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
