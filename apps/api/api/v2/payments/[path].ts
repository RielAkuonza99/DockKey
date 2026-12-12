import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, routePath } from "../../_lib/http.js";
import paymentsCheckout from "../../_lib/handlers/payments-checkout.js";
import paymentsNotify from "../../_lib/handlers/payments-notify.js";

/**
 * POST /api/v2/payments/checkout -> create a DOKU checkout (signed-in user)
 * POST /api/v2/payments/notify   -> DOKU notification (verified signature)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = routePath(req.query.path);
  if (path === "checkout") return paymentsCheckout(req, res);
  if (path === "notify") return paymentsNotify(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
