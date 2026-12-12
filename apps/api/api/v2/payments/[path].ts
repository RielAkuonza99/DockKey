import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors, errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import paymentsCheckout from "../../_lib/handlers/payments-checkout.js";
import paymentsNotify from "../../_lib/handlers/payments-notify.js";
import plansList from "../../_lib/handlers/plans.js";

/**
 * POST /api/v2/payments/checkout -> create a DOKU checkout (signed-in user)
 * POST /api/v2/payments/notify   -> DOKU notification (verified signature)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyCors(req, res);
  if (req.method === "OPTIONS") {
    setSecurityHeaders(res);
    return res.status(204).end();
  }
  const path = requestPath(req.query);
  if (path === "plans") return plansList(req, res);
  if (path === "checkout") return paymentsCheckout(req, res);
  if (path === "notify") return paymentsNotify(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
