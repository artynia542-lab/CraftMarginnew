import { handleAiGenerate, type ApiRequest, type ApiResponse } from '../../server/apiHandlers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    await handleAiGenerate(req, res);
  } catch (err) {
    console.error('Unhandled /api/ai/generate error:', err instanceof Error ? err.message : err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          code: 'INTERNAL_ERROR',
          error: 'Unexpected server error while generating AI copy. Please try again in a minute.',
        })
      );
    }
  }
}
