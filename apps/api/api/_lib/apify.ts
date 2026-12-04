/**
 * Apify Actor client for YouTube & TikTok media resolution.
 *
 * Credentials live only in server-side environment variables. The mobile app
 * never sees the token. Jobs are started asynchronously, polled until a
 * terminal status, then their dataset items are mapped to DockKey's MediaInfo.
 */

import { ConfigError, getConfig } from "./config.js";
import { buildActorInput, isTerminalStatus, mapActorItems } from "./apify-core.js";
import { sanitizeWorkerInfo, type MediaInfo } from "./media-core.js";

export class ApifyProviderError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = "ApifyProviderError";
  }
}

const APIFY_BASE = "https://api.apify.com/v2";

function mapHttpStatus(status: number): { status: number; code: string; message: string } {
  if (status === 401 || status === 403) {
    return { status: 502, code: "MEDIA_PROVIDER_AUTH", message: "Kredensial penyedia media ditolak. Periksa konfigurasi server." };
  }
  if (status === 402) {
    return { status: 503, code: "MEDIA_PROVIDER_CREDITS", message: "Kuota penyedia media tidak mencukupi." };
  }
  if (status === 404) {
    return { status: 502, code: "MEDIA_ACTOR_NOT_FOUND", message: "Actor penyedia media tidak ditemukan." };
  }
  if (status === 429) {
    return { status: 429, code: "MEDIA_BUSY", message: "Penyedia media sedang sibuk. Coba lagi sebentar." };
  }
  if (status >= 500) {
    return { status: 502, code: "MEDIA_PROVIDER_UNAVAILABLE", message: "Penyedia media tidak dapat dihubungi." };
  }
  return { status: 422, code: "MEDIA_UNSUPPORTED", message: "Konten tidak dapat diproses. Pastikan tautan publik dan masih tersedia." };
}

async function apifyFetch(path: string, token: string, init: RequestInit = {}, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${APIFY_BASE}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...init.headers
      },
      signal,
      redirect: "error"
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApifyProviderError(504, "MEDIA_TIMEOUT", "Penyedia media melebihi batas waktu. Coba lagi.");
    }
    throw new ApifyProviderError(502, "MEDIA_PROVIDER_UNAVAILABLE", "Tidak dapat terhubung ke penyedia media.");
  }

  if (!response.ok) {
    const mapped = mapHttpStatus(response.status);
    throw new ApifyProviderError(mapped.status, mapped.code, mapped.message);
  }
  return response.json().catch(() => null);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

/**
 * Resolve a single public video URL through the configured Apify Actor.
 *
 * Uses the documented `runs` → status polling → `dataset items` flow so a long
 * job never blocks a serverless function beyond the configured timeout.
 */
export async function resolveWithApify(platform: "youtube" | "tiktok", url: string): Promise<MediaInfo> {
  const config = getConfig();
  if (!config.APIFY_API_TOKEN) throw new ConfigError("Apify belum dikonfigurasi.");

  const actorId = platform === "youtube" ? config.APIFY_YOUTUBE_ACTOR_ID : config.APIFY_TIKTOK_ACTOR_ID;
  if (!actorId) throw new ConfigError("Actor ID penyedia media belum dikonfigurasi.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.APIFY_TIMEOUT_MS);
  const token = config.APIFY_API_TOKEN;

  try {
    // 1. Start the actor run.
    const runBody = await apifyFetch(
      `/acts/${encodeURIComponent(actorId)}/runs`,
      token,
      { method: "POST", body: JSON.stringify(buildActorInput(platform, url)) },
      controller.signal
    );
    const run = asRecord(runBody);
    const runId = typeof run.id === "string" ? run.id : "";
    if (!runId) throw new ApifyProviderError(502, "MEDIA_BAD_RESPONSE", "Penyedia media mengembalikan respons tidak valid.");

    // 2. Poll until a terminal status is reached.
    const pollIntervalMs = 3000;
    let datasetId = typeof run.defaultDatasetId === "string" ? run.defaultDatasetId : "";
    let status = typeof run.status === "string" ? run.status : "RUNNING";

    while (!isTerminalStatus(status)) {
      await new Promise<void>((resolve) => setTimeout(resolve, pollIntervalMs));
      if (controller.signal.aborted) throw new ApifyProviderError(504, "MEDIA_TIMEOUT", "Penyedia media melebihi batas waktu. Coba lagi.");

      const statusBody = await apifyFetch(`/actor-runs/${encodeURIComponent(runId)}`, token, {}, controller.signal);
      const state = asRecord(statusBody);
      status = typeof state.status === "string" ? state.status : status;
      if (typeof state.defaultDatasetId === "string" && state.defaultDatasetId) datasetId = state.defaultDatasetId;
      if (status === "ABORTED" || status === "TIMED-OUT" || status === "FAILED") {
        throw new ApifyProviderError(422, "MEDIA_JOB_FAILED", "Penyedia media gagal memproses tautan ini.");
      }
    }

    if (!datasetId) throw new ApifyProviderError(502, "MEDIA_BAD_RESPONSE", "Dataset hasil tidak ditemukan.");

    // 3. Read dataset items and map them to the strict MediaInfo contract.
    const items = await apifyFetch(
      `/datasets/${encodeURIComponent(datasetId)}/items?clean=true&limit=20`,
      token,
      { method: "GET" },
      controller.signal
    );
    const mapped = mapActorItems(items, platform, url);
    return sanitizeWorkerInfo(mapped);
  } catch (error) {
    if (error instanceof ApifyProviderError || error instanceof ConfigError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApifyProviderError(504, "MEDIA_TIMEOUT", "Penyedia media melebihi batas waktu. Coba lagi.");
    }
    throw new ApifyProviderError(502, "MEDIA_UNAVAILABLE", "Tidak dapat terhubung ke penyedia media.");
  } finally {
    clearTimeout(timeout);
  }
}
