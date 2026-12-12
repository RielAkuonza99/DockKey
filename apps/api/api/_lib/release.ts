/**
 * Release management (replaces OTA distribution).
 *
 * The APK lives in DBbyte storage; this module validates the artifact and the
 * metadata before anything is published to the database.
 */
import { createHash } from "node:crypto";
import { z } from "zod";

export const APK_MIME = "application/vnd.android.package-archive";
export const MAX_APK_BYTES = 100 * 1024 * 1024; // DBbyte upload limit

export const publishSchema = z
  .object({
    platform: z.enum(["android"]).default("android"),
    version: z.string().trim().min(1).max(40),
    build: z.coerce.number().int().positive(),
    fileName: z.string().trim().min(6).max(120).regex(/^[A-Za-z0-9._-]+\.apk$/, "fileName harus berakhiran .apk"),
    bytes: z.coerce.number().int().positive().max(MAX_APK_BYTES),
    sha256: z.string().trim().regex(/^[a-f0-9]{64}$/i, "sha256 tidak valid").transform((v) => v.toLowerCase()),
    minSdk: z.coerce.number().int().min(21).max(36).default(24),
    notes: z.string().trim().max(2000).optional(),
    mandatory: z.boolean().default(false)
  })
  .strict();

export type PublishInput = z.infer<typeof publishSchema>;

export type ReleaseRecord = PublishInput & {
  id: string;
  url: string;
  publishedAt: string;
};

export class ApkValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApkValidationError";
  }
}

/** APK files are ZIP archives whose first entry is usually AndroidManifest.xml. */
export function validateApkBytes(bytes: Uint8Array, expectedSha256?: string): { sha256: string; bytes: number } {
  if (bytes.byteLength < 1024) throw new ApkValidationError("File APK terlalu kecil.");
  if (bytes.byteLength > MAX_APK_BYTES) throw new ApkValidationError("File APK melebihi batas 100 MB.");
  const magic = bytes.subarray(0, 4);
  if (magic[0] !== 0x50 || magic[1] !== 0x4b) throw new ApkValidationError("File bukan arsip APK/ZIP yang valid.");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (expectedSha256 && sha256 !== expectedSha256.toLowerCase()) {
    throw new ApkValidationError("SHA-256 APK tidak cocok dengan metadata.");
  }
  return { sha256, bytes: bytes.byteLength };
}

/** Public manifest consumed by the mobile app and DockWeb. */
export function toManifest(release: ReleaseRecord, downloadUrl: string) {
  return {
    catalogVersion: release.version,
    apkVersion: release.version,
    apkBuild: release.build,
    apkFile: release.fileName,
    apkSize: `${(release.bytes / 1_000_000).toFixed(2).replace(".", ",")} MB`,
    apkBytes: release.bytes,
    sha256: release.sha256,
    publishedAt: release.publishedAt,
    minSdk: release.minSdk,
    targetSdk: 35,
    mandatory: release.mandatory,
    notes: release.notes ?? "Pembaruan DockKey.",
    url: downloadUrl
  };
}
