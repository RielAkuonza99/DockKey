import type { VercelRequest, VercelResponse } from "@vercel/node";
import { fastSaverKey, getConfig, normalizeProjectKey } from "../config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";

/**
 * GET /api/v1/providers
 * Public capability description for the mobile app and website: which login
 * methods and tool families are actually enabled on this deployment. Only
 * booleans are exposed — never keys, hosts or account details.
 */
export default function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan GET untuk endpoint ini.");
  }

  const config = getConfig();
  const ilove = Boolean(normalizeProjectKey(config.ILOVE_ID) && config.ILOVE_TOKEN);
  const media = Boolean(fastSaverKey(config) || config.APIPEDIA_API || config.INTERAPI_API_KEY);

  res.setHeader("Cache-Control", "public, max-age=300");
  return res.status(200).json({
    data: {
      auth: {
        emailOtp: Boolean(config.RESEND_API_KEY),
        google: Boolean(config.GOOGLE_CLIENT_ID)
      },
      // OAuth client IDs are public by design; the secret never leaves the server.
      googleClientId: config.GOOGLE_CLIENT_ID || null,
      payments: Boolean(config.DOKU_CLIENT_ID && config.DOKU_SECRET_KEY),
      tools: {
        media,
        removebg: Boolean(config.CUOUTLABS_API || config.USEKNOCKOUT_API || ilove),
        vectorize: config.VECTORIZE_MAINTENANCE !== "true",
        document: ilove || Boolean(config.CLOUDCONVERT_API.trim()),
        preset: media
      }
    },
    meta: { action: "providers" }
  });
}
