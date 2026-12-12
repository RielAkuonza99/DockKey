import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import mediaResolve from "../../_lib/handlers/media-resolve.js";

/**
 * POST /api/v1/media/resolve -> resolve a YouTube/TikTok URL via providers.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = requestPath(req.query);
  if (path === "resolve") return mediaResolve(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
