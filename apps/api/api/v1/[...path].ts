import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders } from "../_lib/http.js";
import generate from "../_lib/handlers/generate.js";
import verify from "../_lib/handlers/verify.js";
import removeBg from "../_lib/handlers/remove-bg.js";
import vectorize from "../_lib/handlers/vectorize.js";
import mediaResolve from "../_lib/handlers/media-resolve.js";
import adminOtp from "../_lib/handlers/admin-otp.js";

/**
 * v1 router (keeps the public URLs stable while staying within the Hobby
 * plan's 12-serverless-function limit per deployment):
 *   POST /api/v1/generate        POST /api/v1/verify
 *   POST /api/v1/remove-bg       POST /api/v1/vectorize
 *   POST /api/v1/media/resolve   POST /api/v1/admin/otp
 *   GET  /api/v1/health          (own function)
 */
const routes: Record<string, (req: VercelRequest, res: VercelResponse) => unknown> = {
  generate,
  verify,
  "remove-bg": removeBg,
  vectorize,
  "media/resolve": mediaResolve,
  "admin/otp": adminOtp
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = String(req.query.path ?? "").replace(/\/+$/, "");
  const route = routes[path];
  if (!route) {
    setSecurityHeaders(res);
    return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
  }
  return route(req, res);
}
