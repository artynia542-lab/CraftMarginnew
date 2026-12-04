import { handleAiGenerate, type ApiRequest, type ApiResponse } from '../../server/apiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await handleAiGenerate(req, res);
}
