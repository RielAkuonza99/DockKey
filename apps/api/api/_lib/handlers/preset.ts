import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";
import { MediaInputError, normalizeMediaUrl } from "../media-core.js";
import { MediaProviderError, resolveMedia } from "../media.js";
import { ConfigError } from "../config.js";
import { enforceRateLimit } from "../rate-limit.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "../entitlements.js";
import { findAlightPresetLinks } from "../preset-core.js";
import { fetchTikTokComments } from "../tiktok-comments.js";

const requestSchema = z.object({ url: z.string().trim().min(1).max(2048) });

type PresetLink = ReturnType<typeof findAlightPresetLinks>[number] & {
  source: "caption" | "comment" | "reply";
  sourceAuthor?: string;
  sourceText?: string;
};

/**
 * POST /api/v1/preset
 * Finds Alight Motion preset share links inside a TikTok caption or its public
 * comments (creators usually drop the link in a comment or a reply). Only known
 * Alight hosts are returned; nothing is fetched or opened on the user's behalf.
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
    if (!(await enforceRateLimit(req, res, { prefix: "preset", limit: 5, windowSeconds: 60 }))) return;

    const daily = await checkDailyLimit(req, "preset");
    if (daily && !daily.allowed) return dailyLimitResponse(res, "preset", daily);

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Tempel tautan TikTok yang valid.");

    const { platform, url } = normalizeMediaUrl(parsed.data.url);
    if (platform !== "tiktok") {
      return errorResponse(res, 422, "UNSUPPORTED_PLATFORM", "Preset AM saat ini hanya untuk tautan TikTok.");
    }

    const resolved = await resolveMedia(parsed.data.url);
    // Comment reading is free and best-effort; a failure here only means the
    // caption is searched, never that the whole request fails.
    const scan = await fetchTikTokComments(url, resolved.info.sourceId).catch(() => null);

    const collected = new Map<string, PresetLink>();
    const addFrom = (text: string | null | undefined, source: PresetLink["source"], author?: string) => {
      if (!text) return;
      for (const link of findAlightPresetLinks(text)) {
        if (collected.has(link.url)) continue;
        collected.set(link.url, { ...link, source, sourceAuthor: author, sourceText: text.slice(0, 240) });
      }
    };

    const caption = resolved.info.description ?? resolved.info.title ?? null;
    addFrom(caption, "caption", resolved.info.author);

    // Author comments first: creators usually reply to "preset?" with the link.
    const comments = scan?.comments ?? [];
    const ordered = [...comments].sort((a, b) => Number(b.isAuthor) - Number(a.isAuthor));
    for (const comment of ordered) {
      addFrom(comment.text, comment.parentId ? "reply" : "comment", comment.author);
    }

    const links = [...collected.values()];
    if (daily) await recordUsage(daily.user, "preset", daily.limit);

    return res.status(200).json({
      data: {
        videoUrl: url,
        caption,
        author: resolved.info.author,
        links,
        found: links.length > 0,
        scannedComments: scan?.scannedComments ?? 0,
        scannedReplies: scan?.scannedReplies ?? 0
      },
      meta: { action: "preset.find", provider: resolved.provider }
    });
  } catch (error) {
    if (error instanceof MediaInputError) return errorResponse(res, 422, "INVALID_MEDIA_URL", error.message);
    if (error instanceof MediaProviderError) return errorResponse(res, error.status, error.code, error.message);
    if (error instanceof ConfigError) {
      return errorResponse(res, 503, "MEDIA_DISABLED", "Layanan media belum diaktifkan di server.");
    }
    console.error("[preset] lookup failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
