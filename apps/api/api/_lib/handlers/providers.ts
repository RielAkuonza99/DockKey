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
  const vectorizeMaintenance = config.VECTORIZE_MAINTENANCE === "true";
  const googleClientId = config.GOOGLE_WEB_CLIENT_ID || config.GOOGLE_CLIENT_ID;

  res.setHeader("Cache-Control", "public, max-age=60");
  return res.status(200).json({
    data: {
      auth: {
        emailOtp: Boolean(config.RESEND_API_KEY),
        google: Boolean(googleClientId)
      },
      // OAuth client IDs are public by design; the secret never leaves the server.
      googleClientId: googleClientId || null,
      // Diagnostic values for the "Google login rejected" help text. The
      // signing certificate fingerprint is public information.
      googleAndroid: {
        packageName: "com.dockkey.app",
        sha1: "90:3D:CE:88:9A:B1:C1:38:3F:C5:B9:A3:04:F4:6D:16:E0:70:ED:F9",
        projectNumber: googleClientId ? googleClientId.split("-")[0] : null
      },
      payments: Boolean(config.DOKU_CLIENT_ID && config.DOKU_SECRET_KEY),
      tools: {
        media,
        music: true,
        removebg: Boolean(config.CUOUTLABS_API || config.USEKNOCKOUT_API || ilove),
        vectorize: !vectorizeMaintenance,
        vectorizeMaintenance,
        document: ilove || Boolean(config.CLOUDCONVERT_API.trim()),
        preset: media
      }
    },
    meta: { action: "providers" }
  });
}
