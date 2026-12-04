const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");

type ApiEnvelope<T> = { data: T; meta?: { action?: string } };
type ApiFailure = { error?: { code?: string; message?: string } };
export type VerificationStatus = "accepted" | "pending" | "completed";
export type GeneratorResult = { success: boolean; status: VerificationStatus; email: string; message: string };

const REQUEST_TIMEOUT_MS = 25000;
const MEDIA_TIMEOUT_MS = 180000; // Apify job needs longer than the standard request.

export class ApiError extends Error {
  constructor(message: string, public code?: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

function isAllowedBaseUrl(url: string) {
  // HTTPS everywhere; plain HTTP is only tolerated for local development hosts.
  return /^https:\/\//i.test(url) || (__DEV__ && /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.\d+\.\d+)(:\d+)?/i.test(url));
}

async function request<T>(path: string, options: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
  if (!API_BASE_URL) throw new ApiError("Alamat backend belum dikonfigurasi. Atur EXPO_PUBLIC_API_BASE_URL saat build.", "NOT_CONFIGURED");
  if (!isAllowedBaseUrl(API_BASE_URL)) throw new ApiError("Alamat backend harus menggunakan HTTPS.", "INSECURE_BASE_URL");
  const { timeoutMs = REQUEST_TIMEOUT_MS, ...init } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers }
    });
    const body = (await response.json().catch(() => ({}))) as Partial<ApiEnvelope<T>> & ApiFailure;
    if (!response.ok) {
      const fallback = response.status === 429 ? "Terlalu banyak permintaan. Coba lagi sebentar." : `Permintaan gagal (${response.status}).`;
      throw new ApiError(body.error?.message ?? fallback, body.error?.code, response.status);
    }
    if (body.data === undefined) throw new ApiError("Respons server tidak valid.", "INVALID_RESPONSE", response.status);
    return body.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === "AbortError") throw new ApiError("Koneksi timeout. Periksa internet lalu coba lagi.", "TIMEOUT");
    throw new ApiError("Tidak dapat terhubung ke server. Periksa koneksi internet.", "NETWORK");
  } finally {
    clearTimeout(timeout);
  }
}

export function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>(path, options);
}

export function sendVerificationEmail(email: string) {
  return request<GeneratorResult>("/api/v1/generate", { method: "POST", body: JSON.stringify({ email }) });
}

export function verifyEmail(email: string, magicLink: string) {
  return request<GeneratorResult>("/api/v1/verify", { method: "POST", body: JSON.stringify({ email, magicLink }) });
}

export async function checkApiHealth() {
  return request<{ status: string; service: string; version: string; mode: string }>("/api/v1/health", { method: "GET" });
}

/** Vectorizer.AI mode values. */
export type VectorizeMode = "production" | "preview" | "test";

/** Result of vectorize operation. */
export type VectorizeResult = { svg: string; bytes: number; mode: VectorizeMode; format: string };

/** Media info returned from backend. */
export type MediaInfo = {
  platform: "youtube" | "tiktok";
  title: string;
  author: string;
  durationSeconds: number;
  thumbnail?: string;
  formats: MediaFormat[];
};

export type MediaFormat = {
  id: string;
  kind: "video" | "audio";
  label: string;
  ext: string;
  height?: number;
  sizeBytes?: number;
  url: string;
};

/** Resolve a YouTube/TikTok URL through the backend Apify/worker provider. */
export function resolveMedia(url: string): Promise<MediaInfo> {
  return request<MediaInfo>("/api/v1/media/resolve", {
    method: "POST",
    body: JSON.stringify({ url }),
    timeoutMs: MEDIA_TIMEOUT_MS
  });
}

/** Convert an image to SVG through the backend Vectorizer.AI integration. */
export function vectorizeImage(input: { image: string; filename?: string; mode?: VectorizeMode }): Promise<VectorizeResult> {
  return request<VectorizeResult>("/api/v1/vectorize", {
    method: "POST",
    body: JSON.stringify(input),
    timeoutMs: 90000
  });
}
