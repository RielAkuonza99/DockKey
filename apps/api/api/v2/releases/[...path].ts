import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, routePath } from "../../_lib/http.js";
import releasesLatest from "../../_lib/handlers/releases-latest.js";

/**
 * GET /api/v2/releases/latest  -> public manifest
 * 
 * POST /api/v2/releases        -> publish metadata (handled by index.ts)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = routePath(req.query.path);
  if (path === "latest") return releasesLatest(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
