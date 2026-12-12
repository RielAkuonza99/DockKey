import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders } from "../../_lib/http.js";
import releasesLatest from "../../_lib/handlers/releases-latest.js";
import adminReleases from "../../_lib/handlers/admin-releases.js";

/**
 * GET /api/v2/releases/latest  -> public manifest
 * GET /api/v2/admin/releases   -> release history (admin)
 * POST /api/v2/releases        -> publish metadata (handled by index.ts)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = String(req.query.path ?? "").replace(/\/+$/, "");
  if (path === "latest") return releasesLatest(req, res);
  if (path === "admin/releases") return adminReleases(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
