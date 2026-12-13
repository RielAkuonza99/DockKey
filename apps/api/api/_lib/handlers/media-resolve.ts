import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError } from "../config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";
import { MediaProviderError, resolveMedia } from "../media.js";
import { MediaInputError } from "../media-core.js";
import { enforceRateLimit } from "../rate-limit.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "../entitlements.js";

const requestSchema = z.object({
  url: z.string().trim().min(1).max(2048),
  quality: z.string().trim().max(10).optional()
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
    }
    if (!(await enforceRateLimit(req, res, { prefix: "media-resolve", limit: 10, windowSeconds: 60 }))) return;

    const daily = await checkDailyLimit(req, "media");
    if (daily && !daily.allowed) return dailyLimitResponse(res, "media", daily);

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Tempel tautan video yang valid.");

    const resolved = await resolveMedia(parsed.data.url, { quality: parsed.data.quality });
    if (daily) await recordUsage(daily.user, "media", daily.limit);
    return res.status(200).json({
      data: resolved.info,
      meta: { action: "media-resolve", provider: resolved.provider }
    });
  } catch (error) {
    if (error instanceof ConfigError) return errorResponse(res, 503, "MEDIA_DISABLED", "Layanan unduhan belum diaktifkan di server.");
    if (error instanceof MediaInputError) return errorResponse(res, 422, "INVALID_MEDIA_URL", error.message);
    if (error instanceof MediaProviderError) return errorResponse(res, error.status, error.code, error.message);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
