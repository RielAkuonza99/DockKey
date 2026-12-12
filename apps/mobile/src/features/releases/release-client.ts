import { getAppVersion } from "../../lib/app-version";

/**
 * Release metadata berasal dari backend DockKey (`/api/v2/releases/latest`),
 * yang meneruskan URL unduhan APK resmi (DBbyte/CDN atau proxy backend).
 * `EXPO_PUBLIC_RELEASE_URL` bisa menimpa alamat untuk pengujian.
 */
const DEFAULT_MANIFEST_URL = "https://dockkeybackend.vercel.app/api/v2/releases/latest";
export const MANIFEST_URL = process.env.EXPO_PUBLIC_RELEASE_URL?.trim() || DEFAULT_MANIFEST_URL;
export const SITE_URL = "https://www.dockkey.web.id";

const RELEASE_TIMEOUT_MS = 12000;
const CHECK_THROTTLE_MS = 6 * 60 * 60 * 1000; // cek maksimal tiap 6 jam

export type ReleaseInfo = {
  catalogVersion: string;
  apkVersion: string;
  apkBuild: number;
  apkFile: string;
  apkSize: string;
  apkBytes: number;
  sha256: string;
  publishedAt: string;
  minSdk?: number;
  targetSdk?: number;
  notes?: string;
  mandatory: boolean;
  url?: string;
};

export class ReleaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReleaseError";
  }
}

function isHttps(url: string) {
  return /^https:\/\//i.test(url);
}

/** Origin tanpa path, mis. https://www.dockkey.web.id */
export function releaseOrigin() {
  try {
    return new URL(MANIFEST_URL).origin;
  } catch {
    return SITE_URL;
  }
}

export function downloadUrl(release?: ReleaseInfo | null) {
  // Prefer the URL published by the backend; fall back to the DockWeb asset.
  if (release?.url && isHttps(release.url)) return release.url;
  return `${releaseOrigin()}/assets/source/dockkey.apk`;
}

export function downloadPageUrl() {
  // Always send users to the public DockKey site, never the API origin.
  return `${SITE_URL}/#unduh`;
}

/** Membaca build (versionCode) aplikasi yang terpasang. */
export function installedBuild(): number {
  const value = Number(getAppVersion().build);
  return Number.isFinite(value) ? value : 0;
}

export function isUpdateAvailable(release: ReleaseInfo): boolean {
  return release.apkBuild > installedBuild();
}

export function canCheckAgain(lastCheckedAt: number | null, now = Date.now()): boolean {
  if (!lastCheckedAt) return true;
  return now - lastCheckedAt >= CHECK_THROTTLE_MS;
}

/**
 * Mengambil metadata rilis terbaru. Kegagalan jaringan dilempar sebagai
 * `ReleaseError` dengan pesan ramah; tidak pernah menggantung tanpa timeout.
 */
export async function fetchLatestRelease(signal?: AbortSignal): Promise<ReleaseInfo> {
  if (!isHttps(MANIFEST_URL)) throw new ReleaseError("Alamat server rilis tidak aman.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), RELEASE_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener("abort", forwardAbort);

  try {
    const response = await fetch(MANIFEST_URL, {
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) throw new ReleaseError(`Server rilis menolak permintaan (${response.status}).`);

    const raw = (await response.json().catch(() => null)) as Partial<ReleaseInfo> | null;
    if (!raw || typeof raw.apkVersion !== "string" || typeof raw.apkBuild !== "number") {
      throw new ReleaseError("Format data rilis tidak dikenali.");
    }

    return {
      catalogVersion: raw.catalogVersion ?? raw.apkVersion,
      apkVersion: raw.apkVersion,
      apkBuild: raw.apkBuild,
      apkFile: raw.apkFile ?? "DockKey.apk",
      apkSize: raw.apkSize ?? "",
      apkBytes: raw.apkBytes ?? 0,
      sha256: raw.sha256 ?? "",
      publishedAt: raw.publishedAt ?? "",
      minSdk: raw.minSdk,
      targetSdk: raw.targetSdk,
      notes: raw.notes,
      mandatory: raw.mandatory === true,
      url: typeof raw.url === "string" ? raw.url : undefined
    };
  } catch (error) {
    if (error instanceof ReleaseError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new ReleaseError("Waktu habis saat menghubungi server rilis. Coba lagi.");
    }
    throw new ReleaseError("Tidak dapat terhubung ke server rilis. Periksa koneksi internet.");
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
