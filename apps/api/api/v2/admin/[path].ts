import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors, errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import adminReleases from "../../_lib/handlers/admin-releases.js";
import adminPayments from "../../_lib/handlers/admin-payments.js";
import adminUsers from "../../_lib/handlers/admin-users.js";
import adminUserPlan from "../../_lib/handlers/admin-user-plan.js";

/**
 * GET  /api/v2/admin/releases    -> release history (admin session required)
 * GET  /api/v2/admin/users       -> user directory + daily usage
 * GET  /api/v2/admin/payments    -> payment history
 * POST /api/v2/admin/plan         -> grant or revoke a plan by hand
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
  if (path === "users") return adminUsers(req, res);
  if (path === "plan") return adminUserPlan(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
