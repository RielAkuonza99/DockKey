import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors, errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import meSubscription from "../../_lib/handlers/me-subscription.js";
import mePayments from "../../_lib/handlers/me-payments.js";

/**
 * GET /api/v2/me/subscription -> current subscription and payments.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res);
  if (req.method === "OPTIONS") {
    setSecurityHeaders(res);
    return res.status(204).end();
  }
  const path = requestPath(req.query);
  if (path === "subscription") return meSubscription(req, res);
  if (path === "payments") return mePayments(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
