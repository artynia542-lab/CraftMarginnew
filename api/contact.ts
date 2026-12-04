import { handleContact, type ApiRequest, type ApiResponse } from '../server/apiHandlers';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await handleContact(req, res);
}
