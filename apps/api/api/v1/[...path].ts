import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, setSecurityHeaders, requestPath } from "../_lib/http.js";
import generate from "../_lib/handlers/generate.js";
import verify from "../_lib/handlers/verify.js";
import providers from "../_lib/handlers/providers.js";
import preset from "../_lib/handlers/preset.js";
import removeBg from "../_lib/handlers/remove-bg.js";
import vectorize from "../_lib/handlers/vectorize.js";
import documentCompress from "../_lib/handlers/document-compress.js";
import music from "../_lib/handlers/music.js";

/**
 * v1 router for single-segment routes (multi-segment routes live in their own
 * `[path].ts` folders so Vercel routes them correctly):
 *   POST /api/v1/generate        POST /api/v1/verify
 *   POST /api/v1/remove-bg       POST /api/v1/vectorize
 *   POST /api/v1/document        (compress + convert, quota family "document")
 *   POST /api/v1/preset          (Alight Motion links in TikTok captions/comments)
 *   POST /api/v1/music           (Audius search/stream/download)
 *   GET  /api/v1/providers       (public capability flags)
 *   GET  /api/v1/health          (own function)
 *   POST /api/v1/admin/otp       (api/v1/admin/[path].ts)
 *   POST /api/v1/media/resolve   (api/v1/media/[path].ts)
 */
const routes: Record<string, (req: VercelRequest, res: VercelResponse) => unknown> = {
  generate,
  verify,
  providers,
  preset,
  document: documentCompress,
  music,
  "remove-bg": removeBg,
  vectorize
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = requestPath(req.query);
  const route = routes[path];
  if (!route) {
    setSecurityHeaders(res);
    return errorResponse(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
  }
  return route(req, res);
}
