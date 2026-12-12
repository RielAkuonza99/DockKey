import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyCors, errorResponse, setSecurityHeaders } from "../../_lib/http.js";
import { ReleaseStoreUnavailableError, latestRelease } from "../../_lib/releases-store.js";
import { toManifest } from "../../_lib/release.js";
import { objectDownloadUrl } from "../../_lib/storage.js";

/**
 * GET /api/v2/releases/latest
 * Public manifest consumed by DockWeb. Mirrors the shape of releases.json so
 * the mobile release client keeps working without changes.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan GET untuk endpoint ini.");
  }
  try {
    const release = await latestRelease();
    if (!release) return errorResponse(res, 404, "NO_RELEASE", "Belum ada rilis yang dipublikasikan.");
    const origin = process.env.DOCKKEY_API_ORIGIN ?? `https://${req.headers.host ?? "dockkeybackend.vercel.app"}`;
    const downloadUrl = objectDownloadUrl(release.fileName, origin);
    return res.status(200).json(toManifest(release, downloadUrl));
  } catch (error) {
    if (error instanceof ReleaseStoreUnavailableError) {
      return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur rilis belum diaktifkan di server.");
    }
    console.error("[releases] latest failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
