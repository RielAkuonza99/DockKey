import type { VercelRequest, VercelResponse } from "@vercel/node";
import { timingSafeEqual } from "node:crypto";
import { getConfig } from "../../_lib/config.js";
import { errorResponse, setSecurityHeaders } from "../../_lib/http.js";
import { publishSchema } from "../../_lib/release.js";
import {
  registerRelease,
  ReleaseConflictError,
  ReleaseStoreUnavailableError
} from "../../_lib/releases-store.js";
import { StorageError, StorageNotConfiguredError } from "../../_lib/storage.js";
import { requireAdmin } from "../../_lib/session.js";

function bearer(req: VercelRequest): string {
  const header = req.headers.authorization;
  const value = Array.isArray(header) ? header[0] : header;
  return value?.replace(/^Bearer\s+/i, "").trim() ?? "";
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/**
 * POST /api/v2/releases
 * Registers release metadata after the APK has been uploaded to DBbyte.
 * Authorization: admin session, or `Authorization: Bearer <RELEASE_PUBLISH_TOKEN>`
 * for the CI release pipeline. The stored APK is verified (size + SHA-256)
 * before the release becomes visible.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
  }

  let actorId: string | null = null;
  const token = bearer(req);
  const publishToken = getConfig().RELEASE_PUBLISH_TOKEN;
  if (publishToken && token && safeEqual(token, publishToken)) {
    actorId = null;
  } else {
    const admin = await requireAdmin(req, res);
    if (!admin) return;
    actorId = admin.id;
  }

  const parsed = publishSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => issue.path.join(".")))].join(", ");
    return errorResponse(res, 400, "INVALID_REQUEST", `Metadata rilis tidak valid: ${fields || "periksa input"}.`);
  }

  try {
    const origin = process.env.DOCKKEY_API_ORIGIN ?? `https://${req.headers.host ?? "dockkeybackend.vercel.app"}`;
    const release = await registerRelease(parsed.data, actorId, origin);
    return res.status(201).json({ data: release, meta: { action: "release.publish" } });
  } catch (error) {
    if (error instanceof ReleaseStoreUnavailableError) {
      return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur rilis belum diaktifkan di server.");
    }
    if (error instanceof ReleaseConflictError) return errorResponse(res, 409, "RELEASE_CONFLICT", error.message);
    if (error instanceof StorageNotConfiguredError) {
      return errorResponse(res, 503, "STORAGE_DISABLED", "Penyimpanan APK belum dikonfigurasi.");
    }
    if (error instanceof StorageError) {
      return errorResponse(res, 502, "STORAGE_ERROR", "APK belum tersedia di penyimpanan atau tidak dapat dibaca.");
    }
    console.error("[releases] publish failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
