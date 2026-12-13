/**
 * Media provider adapter with automatic failover.
 *
 * Order: FastSaver (primary) → APIPedia → InterAPI (failover).
 * Instagram uses APIPedia only.
 * A failover happens on: network error, 5xx, 402 (no credits), 429 (rate limit),
 * or provider payload that signals insufficient balance/quota.
 *
 * API keys stay server-side. The mobile app only receives a sanitized MediaInfo.
 */

import { ConfigError, fastSaverKey, getConfig } from "./config.js";
import { sanitizeWorkerInfo, type MediaInfo } from "./media-core.js";
import {
  mapAPIPedia,
  mapFastSaverFetch,
  mapFastSaverYoutube,
  mapInterAPI,
  shouldFailover,
  type MediaPlatform,
  ProviderResponseError
} from "./media-provider-core.js";

export class MediaProviderError extends Error {
  constructor(public status: number, public code: string, message: string, public provider?: string) {
    super(message);
    this.name = "MediaProviderError";
  }
}

type FetchResult =
  | { ok: true; info: MediaInfo }
  | { ok: false; failover: boolean; code: string; message: string };

type FetchOutcome = { ok: true; body: unknown } | Extract<FetchResult, { ok: false }>;

function mapHttp(status: number): { failover: boolean; code: string; message: string } {
  if (status === 402 || status === 429) {
    return { failover: true, code: "PROVIDER_LIMIT", message: "Kuota provider habis. Mencoba penyedia cadangan…" };
  }
  if (status >= 500) return { failover: true, code: "PROVIDER_UNAVAILABLE", message: "Provider sedang gangguan. Mencoba cadangan…" };
  // One provider rejecting a link (region lock, logged-out restriction, expired
  // key) says nothing about the others, so the chain always gets a second try.
  if (status === 401 || status === 403) {
    return { failover: true, code: "PROVIDER_AUTH", message: "Kredensial provider ditolak. Mencoba cadangan…" };
  }
  if (status === 404) {
    return { failover: true, code: "MEDIA_NOT_FOUND", message: "Konten tidak ditemukan di provider ini. Mencoba cadangan…" };
  }
  return { failover: true, code: "MEDIA_UNSUPPORTED", message: "Konten tidak dapat diproses. Mencoba penyedia cadangan…" };
}

async function providerFetch(path: string, apiKey: string, header: string, init: RequestInit = {}, timeoutMs = 60000): Promise<FetchOutcome> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(path, {
      ...init,
      headers: { Accept: "application/json", [header]: apiKey, ...init.headers },
      signal: controller.signal,
      redirect: "error"
    });
    const rawText = await response.text();
    let body: unknown = null;
    try { body = JSON.parse(rawText); } catch { /* handled below */ }

    if (!response.ok) {
      const detail = body && typeof body === "object" ? String((body as Record<string, unknown>).detail ?? (body as Record<string, unknown>).message ?? "") : "";
      const mapped = mapHttp(response.status);
      return {
        ok: false as const,
        failover: mapped.failover || shouldFailover(response.status, detail),
        code: mapped.code,
        message: detail || mapped.message
      };
    }
    return { ok: true, body };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { ok: false as const, failover: true, code: "PROVIDER_TIMEOUT", message: "Provider melebihi batas waktu. Mencoba cadangan…" };
    }
    return { ok: false as const, failover: true, code: "PROVIDER_NETWORK", message: "Tidak dapat terhubung ke provider. Mencoba cadangan…" };
  } finally {
    clearTimeout(timeout);
  }
}

async function tryFastSaver(platform: MediaPlatform, url: string, timeoutMs: number, quality?: string): Promise<FetchResult> {
  if (platform === "instagram") return { ok: false, failover: true, code: "NOT_CONFIGURED", message: "FastSaver tidak mendukung Instagram." };
  const key = fastSaverKey(getConfig());
  if (!key) return { ok: false, failover: true, code: "NOT_CONFIGURED", message: "FastSaver belum dikonfigurasi." };
  const base = getConfig().FASTSAVER_API_URL.replace(/\/+$/, "");

  let result: Awaited<ReturnType<typeof providerFetch>>;
  if (platform === "youtube") {
    result = await providerFetch(
      `${base}/v1/youtube/download`,
      key,
      "X-Api-Key",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, format: quality || "1080p" }) },
      timeoutMs
    );
  } else {
    result = await providerFetch(`${base}/v1/fetch?url=${encodeURIComponent(url)}`, key, "X-Api-Key", { method: "GET" }, timeoutMs);
  }
  if (!result.ok) return result;
  try {
    const info = platform === "youtube" ? mapFastSaverYoutube(result.body) : mapFastSaverFetch(result.body, "tiktok");
    return { ok: true, info: sanitizeWorkerInfo(info) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Respons provider tidak valid.";
    return { ok: false, failover: true, code: "BAD_RESPONSE", message };
  }
}

async function tryInterAPI(platform: MediaPlatform, url: string, timeoutMs: number): Promise<FetchResult> {
  if (platform === "instagram") return { ok: false, failover: true, code: "NOT_CONFIGURED", message: "InterAPI tidak mendukung Instagram." };
  const key = getConfig().INTERAPI_API_KEY;
  if (!key) return { ok: false, failover: true, code: "NOT_CONFIGURED", message: "InterAPI belum dikonfigurasi." };
  const base = getConfig().INTERAPI_API_URL.replace(/\/+$/, "");
  const endpoint = platform === "youtube" ? "youtube" : "tiktok";
  const result = await providerFetch(`${base}/api/v1/${endpoint}?url=${encodeURIComponent(url)}`, key, "X-API-Key", { method: "GET" }, timeoutMs);
  if (!result.ok) return result;
  try {
    const info = mapInterAPI(result.body, platform);
    return { ok: true, info: sanitizeWorkerInfo(info) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Respons provider tidak valid.";
    return { ok: false, failover: true, code: "BAD_RESPONSE", message };
  }
}

async function tryAPIPedia(platform: MediaPlatform, url: string, timeoutMs: number): Promise<FetchResult> {
  const key = getConfig().APIPEDIA_API;
  if (!key) return { ok: false, failover: true, code: "NOT_CONFIGURED", message: "APIPedia belum dikonfigurasi." };
  const base = getConfig().APIPEDIA_API_URL.replace(/\/+$/, "");
  const result = await providerFetch(
    `${base}/v1/dl/${platform}/fetch`,
    `Bearer ${key}`,
    "Authorization",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) },
    timeoutMs
  );
  if (!result.ok) return result;
  try {
    const info = mapAPIPedia(result.body, platform);
    return { ok: true, info: sanitizeWorkerInfo(info) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Respons provider tidak valid.";
    return { ok: false, failover: true, code: "BAD_RESPONSE", message };
  }
}

/**
 * Resolve a normalized public URL through the provider chain.
 * Throws a controlled error only when all usable providers fail.
 */
export type ResolvedMedia = { info: MediaInfo; provider: string };

export async function resolveWithProviders(platform: MediaPlatform, url: string, options: { quality?: string } = {}): Promise<ResolvedMedia> {
  const config = getConfig();
  const hasInstagram = Boolean(config.APIPEDIA_API);
  const hasLegacy = Boolean(fastSaverKey(config) || config.INTERAPI_API_KEY);
  if (platform === "instagram" ? !hasInstagram : !hasLegacy && !hasInstagram) {
    throw new ConfigError("Belum ada penyedia media yang dikonfigurasi di server.");
  }

  const timeout = config.MEDIA_PROVIDER_TIMEOUT_MS;
  // APIPedia exposes the full format list (all source resolutions), so it is
  // tried first; FastSaver and InterAPI remain the failover path. Instagram is
  // only supported by APIPedia.
  const chain: Array<{ name: string; run: () => Promise<FetchResult> }> =
    platform === "instagram"
      ? [{ name: "APIPedia", run: () => tryAPIPedia(platform, url, timeout) }]
      : [
          { name: "APIPedia", run: () => tryAPIPedia(platform, url, timeout) },
          { name: "FastSaver", run: () => tryFastSaver(platform, url, timeout, options.quality) },
          { name: "InterAPI", run: () => tryInterAPI(platform, url, timeout) }
        ];

  const failures: string[] = [];
  let notFound = 0;
  for (const provider of chain) {
    const result = await provider.run();
    if (result.ok) return { info: result.info, provider: provider.name };
    failures.push(`${provider.name}: ${result.message}`);
    if (result.code === "MEDIA_NOT_FOUND") notFound++;
  }

  // Detail provider hanya untuk log server, tidak pernah dikirim ke klien.
  console.warn(`[media] semua penyedia gagal untuk ${platform}: ${failures.join(" | ")}`);
  if (notFound === chain.length) {
    throw new MediaProviderError(404, "MEDIA_NOT_FOUND", "Konten tidak ditemukan atau sudah dihapus.", "chain");
  }
  // YouTube in particular often answers "logged-out access" or "not found" when
  // a specific video is age/region gated. Say so instead of a generic failure.
  const gated = failures.some((entry) => /logged-out|login|media not found|download\.failed/i.test(entry));
  throw new MediaProviderError(
    422,
    gated ? "MEDIA_GATED" : "ALL_PROVIDERS_FAILED",
    gated
      ? "Video ini belum bisa diambil otomatis. Biasanya karena dibatasi usia/daerah atau sedang ramai. Coba video lain, atau ulangi beberapa saat lagi."
      : "Konten belum bisa diambil saat ini. Pastikan video publik, lalu coba lagi beberapa saat.",
    "chain"
  );
}
