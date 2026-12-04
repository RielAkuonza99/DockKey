import { ConfigError, getConfig } from "./config.js";
import { MediaInputError, normalizeMediaUrl, sanitizeWorkerInfo, type MediaInfo } from "./media-core.js";
import { ApifyProviderError, resolveWithApify } from "./apify.js";

export class MediaProviderError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
    this.name = "MediaProviderError";
  }
}

function mapWorkerStatus(status: number): { status: number; code: string; message: string } {
  if (status === 400 || status === 422) {
    return { status: 422, code: "MEDIA_UNSUPPORTED", message: "Konten tidak dapat diproses. Pastikan tautan publik dan masih tersedia." };
  }
  if (status === 401 || status === 403) {
    return { status: 502, code: "MEDIA_WORKER_AUTH", message: "Layanan media menolak kredensial server." };
  }
  if (status === 404) {
    return { status: 404, code: "MEDIA_NOT_FOUND", message: "Konten tidak ditemukan atau sudah dihapus." };
  }
  if (status === 429) {
    return { status: 429, code: "MEDIA_BUSY", message: "Layanan media sedang sibuk. Coba lagi sebentar." };
  }
  return { status: 502, code: "MEDIA_UNAVAILABLE", message: "Layanan media tidak dapat dihubungi." };
}

/** Resolve through the self-hosted yt-dlp worker (fallback). */
async function resolveWithWorker(url: string): Promise<MediaInfo> {
  const config = getConfig();
  if (!config.MEDIA_WORKER_URL) throw new ConfigError("Media worker belum dikonfigurasi.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.MEDIA_TIMEOUT_MS);
  try {
    const response = await fetch(`${config.MEDIA_WORKER_URL.replace(/\/+$/, "")}/resolve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(config.MEDIA_WORKER_TOKEN ? { Authorization: `Bearer ${config.MEDIA_WORKER_TOKEN}` } : {})
      },
      body: JSON.stringify({ url }),
      signal: controller.signal,
      redirect: "error"
    });

    if (!response.ok) {
      const mapped = mapWorkerStatus(response.status);
      throw new MediaProviderError(mapped.status, mapped.code, mapped.message);
    }
    const body: unknown = await response.json().catch(() => null);
    if (!body) throw new MediaProviderError(502, "MEDIA_BAD_RESPONSE", "Layanan media mengembalikan respons tidak valid.");
    return sanitizeWorkerInfo(body);
  } catch (error) {
    if (error instanceof MediaProviderError || error instanceof MediaInputError || error instanceof ConfigError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new MediaProviderError(504, "MEDIA_TIMEOUT", "Layanan media melebihi batas waktu. Coba lagi.");
    }
    throw new MediaProviderError(502, "MEDIA_UNAVAILABLE", "Tidak dapat terhubung ke layanan media.");
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Resolve a public YouTube/TikTok URL. Apify Actors are the primary provider;
 * the self-hosted worker is used as a fallback when no Apify token exists.
 */
export async function resolveMedia(rawUrl: string): Promise<MediaInfo> {
  const config = getConfig();
  const { platform, url } = normalizeMediaUrl(rawUrl);

  if (config.APIFY_API_TOKEN) {
    try {
      return await resolveWithApify(platform, url);
    } catch (error) {
      if (error instanceof ApifyProviderError) {
        throw new MediaProviderError(error.status, error.code, error.message);
      }
      throw error;
    }
  }

  return resolveWithWorker(url);
}
