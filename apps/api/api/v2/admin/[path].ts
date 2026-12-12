import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors, errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import adminReleases from "../../_lib/handlers/admin-releases.js";
import adminPayments from "../../_lib/handlers/admin-payments.js";

/**
 * GET /api/v2/admin/releases -> release history (admin session required)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res);
  if (req.method === "OPTIONS") {
    setSecurityHeaders(res);
    return res.status(204).end();
  }
  const path = requestPath(req.query);
  if (path === "releases") return adminReleases(req, res);
  if (path === "payments") return adminPayments(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
