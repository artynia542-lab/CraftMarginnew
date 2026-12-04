import { handleContact, type ApiRequest, type ApiResponse } from '../server/apiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    await handleContact(req, res);
  } catch (err) {
    console.error('Unhandled /api/contact error:', err instanceof Error ? err.message : err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Unable to send your message right now.' }));
    }
  }
}
