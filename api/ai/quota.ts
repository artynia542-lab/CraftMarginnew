import { handleAiQuota, type ApiRequest, type ApiResponse } from '../../server/apiHandlers.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  try {
    handleAiQuota(req, res);
  } catch (err) {
    console.error('Unhandled /api/ai/quota error:', err instanceof Error ? err.message : err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ code: 'INTERNAL_ERROR', error: 'Unable to check AI quota right now.' }));
    }
  }
}
