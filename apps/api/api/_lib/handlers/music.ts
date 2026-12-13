import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError } from "../config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";
import { MusicError, resolveStreamUrl, searchTracks, trendingTracks } from "../music.js";
import { enforceRateLimit } from "../rate-limit.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "../entitlements.js";

const requestSchema = z
  .object({
    action: z.enum(["search", "trending", "stream", "download"]),
    query: z.string().trim().max(120).optional(),
    id: z.string().trim().max(64).optional()
  })
  .strict();

/**
 * POST /api/v1/music
 * Audius catalogue: search, trending, and a signed stream URL for playback or
 * download. Listening is free; saving a track is charged to the `media` daily
 * family exactly once.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
    }
    if (!(await enforceRateLimit(req, res, { prefix: "music", limit: 30, windowSeconds: 60 }))) return;

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Permintaan musik tidak valid.");
    const { action, query, id } = parsed.data;

    if (action === "search") {
      if (!query) return errorResponse(res, 400, "INVALID_REQUEST", "Tulis judul atau nama artis.");
      const tracks = await searchTracks(query, 20);
      return res.status(200).json({ data: { tracks }, meta: { action: "music.search" } });
    }

    if (action === "trending") {
      const tracks = await trendingTracks(20);
      return res.status(200).json({ data: { tracks }, meta: { action: "music.trending" } });
    }

    if (!id) return errorResponse(res, 400, "INVALID_REQUEST", "ID lagu wajib diisi.");

    if (action === "download") {
      const daily = await checkDailyLimit(req, "media");
      if (daily && !daily.allowed) return dailyLimitResponse(res, "media", daily);
      const result = await resolveStreamUrl(id);
      if (daily) await recordUsage(daily.user, "media", daily.limit);
      return res.status(200).json({ data: result, meta: { action: "music.download", provider: "Audius" } });
    }

    const result = await resolveStreamUrl(id);
    return res.status(200).json({ data: result, meta: { action: "music.stream", provider: "Audius" } });
  } catch (error) {
    if (error instanceof MusicError) return errorResponse(res, error.status, error.code, error.message);
    if (error instanceof ConfigError) {
      return errorResponse(res, 503, "MUSIC_DISABLED", "Layanan musik belum diaktifkan di server.");
    }
    console.error("[music] request failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
