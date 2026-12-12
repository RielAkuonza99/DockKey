import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../../_lib/http.js";
import { listReleases, ReleaseStoreUnavailableError } from "../../_lib/releases-store.js";
import { requireAdmin } from "../../_lib/session.js";

/**
 * GET /api/v2/admin/releases
 * Full release history for the admin dashboard.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const admin = await requireAdmin(req, res);
  if (!admin) return;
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
