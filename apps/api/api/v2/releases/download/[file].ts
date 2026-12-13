import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Readable } from "node:stream";
import { errorResponse, setSecurityHeaders } from "../../../_lib/http.js";
import { latestRelease, ReleaseStoreUnavailableError } from "../../../_lib/releases-store.js";
import { openObject, StorageNotConfiguredError, StorageError } from "../../../_lib/storage.js";

/**
 * GET /api/v2/releases/download/{file}
 * Streams the APK from DBbyte storage without exposing the storage API key.
 * Used when the bucket is private; when a public CDN is configured the
 * manifest points there instead.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan GET untuk endpoint ini.");
  }

  const requested = String(req.query.file ?? "");
  // "latest" is a stable alias so /assets/source/dockkey.apk on the site keeps
  // working across releases without editing the redirect target.
  const wantsLatest = requested === "latest";
  if (!wantsLatest && !/^[A-Za-z0-9._-]+\.apk$/.test(requested)) {
    return errorResponse(res, 400, "INVALID_FILE", "Nama file tidak valid.");
  }

  try {
    // Only the currently published APK is served.
    const release = await latestRelease();
    if (!release) {
      return errorResponse(res, 404, "NOT_FOUND", "Belum ada rilis yang dipublikasikan.");
    }
    const file = wantsLatest ? release.fileName : requested;
    if (file !== release.fileName) {
      return errorResponse(res, 404, "NOT_FOUND", "Rilis tidak ditemukan.");
    }
    const object = await openObject(file);
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${file}"`);
    res.setHeader("Cache-Control", wantsLatest ? "public, max-age=300" : "public, max-age=3600");
    if (object.size) res.setHeader("Content-Length", String(object.size));
    if (req.method === "HEAD") return res.status(200).end();
    const nodeStream = Readable.fromWeb(object.stream as Parameters<typeof Readable.fromWeb>[0]);
    nodeStream.on("error", () => res.destroy());
    return nodeStream.pipe(res);
  } catch (error) {
    if (error instanceof ReleaseStoreUnavailableError) {
      return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur rilis belum diaktifkan di server.");
    }
    if (error instanceof StorageNotConfiguredError) {
      return errorResponse(res, 503, "STORAGE_DISABLED", "Penyimpanan APK belum dikonfigurasi.");
    }
    if (error instanceof StorageError && error.status === 404) {
      return errorResponse(res, 404, "NOT_FOUND", "File APK tidak ditemukan.");
    }
    console.error("[releases] download failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 502, "STORAGE_ERROR", "Gagal mengambil file APK.");
  }
}
