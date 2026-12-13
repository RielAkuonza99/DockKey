import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { applyCors, errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { listReleases, ReleaseStoreUnavailableError, updateReleaseMeta } from "../releases-store.js";
import { requireAdmin } from "../session.js";

const updateSchema = z
  .object({
    build: z.coerce.number().int().positive(),
    notes: z.string().max(1000).nullable().optional(),
    mandatory: z.boolean().optional()
  })
  .strict();

/**
 * GET  /api/v2/admin/releases  → full release history
 * PATCH /api/v2/admin/releases → edit a published release's notes/mandatory flag
 *
 * Admin session required. The APK artifact itself stays immutable.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET" && req.method !== "PATCH") return methodNotAllowed(res, ["GET", "PATCH"]);
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === "PATCH") {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Kirim build dan catatan yang valid.");
    const { build, notes, mandatory } = parsed.data;
    if (notes === undefined && mandatory === undefined) {
      return errorResponse(res, 400, "INVALID_REQUEST", "Tidak ada perubahan yang dikirim.");
    }
    try {
      const release = await updateReleaseMeta(build, { notes, mandatory }, admin.id);
      if (!release) return errorResponse(res, 404, "NOT_FOUND", "Rilis tidak ditemukan.");
      return res.status(200).json({ data: release, meta: { action: "release.update" } });
    } catch (error) {
      if (error instanceof ReleaseStoreUnavailableError) {
        return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur rilis belum diaktifkan di server.");
      }
      console.error("[admin] release update failed:", error instanceof Error ? error.message : error);
      return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
    }
  }

  try {
    const items = await listReleases(20);
    return res.status(200).json({ data: { items }, meta: { action: "admin.releases" } });
  } catch (error) {
    if (error instanceof ReleaseStoreUnavailableError) {
      return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur rilis belum diaktifkan di server.");
    }
    console.error("[admin] releases failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
