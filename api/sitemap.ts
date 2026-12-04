import { handleSitemap, type ApiRequest, type ApiResponse } from '../server/apiHandlers';

export default function handler(req: ApiRequest, res: ApiResponse) {
  handleSitemap(req, res);
}
