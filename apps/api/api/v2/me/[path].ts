import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders } from "../../_lib/http.js";
import meSubscription from "../../_lib/handlers/me-subscription.js";

/**
 * GET /api/v2/me/subscription -> current subscription and payments.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = String(req.query.path ?? "").replace(/\/+$/, "");
  if (path === "subscription") return meSubscription(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
