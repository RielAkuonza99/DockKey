import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, routePath } from "../../_lib/http.js";
import adminReleases from "../../_lib/handlers/admin-releases.js";

/**
 * GET /api/v2/admin/releases -> release history (admin session required)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = routePath(req.query.path);
  if (path === "releases") return adminReleases(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
