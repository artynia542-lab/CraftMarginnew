import { handleAiQuota, type ApiRequest, type ApiResponse } from '../../server/apiHandlers';

export default function handler(req: ApiRequest, res: ApiResponse) {
  handleAiQuota(req, res);
}
