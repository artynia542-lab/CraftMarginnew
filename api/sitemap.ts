import { handleSitemap, type ApiRequest, type ApiResponse } from '../server/apiHandlers.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  try {
    handleSitemap(req, res);
  } catch (err) {
    console.error('Unhandled /api/sitemap error:', err instanceof Error ? err.message : err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Unable to generate sitemap.');
    }
  }
}
