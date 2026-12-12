import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, requestPath } from "../../_lib/http.js";
import adminOtp from "../../_lib/handlers/admin-otp.js";

/**
 * POST /api/v1/admin/otp -> request a sign-in OTP for the administrator.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = requestPath(req.query);
  if (path === "otp") return adminOtp(req, res);
  setSecurityHeaders(res);
  return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}
