import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import releasesLatest from "../../_lib/handlers/releases-latest.js";

/**
 * GET /api/v2/releases/latest  -> public manifest
 * 
 * POST /api/v2/releases        -> publish metadata (handled by index.ts)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = requestPath(req.query);
  if (path === "latest") return releasesLatest(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
