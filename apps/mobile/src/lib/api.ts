const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");

type ApiEnvelope<T> = { data: T; meta?: { action?: string } };
type ApiFailure = { error?: { code?: string; message?: string } };
export type VerificationStatus = "accepted" | "pending" | "completed";
export type GeneratorResult = { success: boolean; status: VerificationStatus; email: string; message: string };

const REQUEST_TIMEOUT_MS = 25000;

/**
 * Bearer token for the optional DockKey account. The admin/regular email OTP
 * flow stores it in SecureStore; tools keep working without an account.
 */
let bearerToken: string | null = null;

export function setAuthToken(token: string | null) {
  bearerToken = token;
}
const MEDIA_TIMEOUT_MS = 180000; // Media resolution can take longer than a standard request.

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
  if (!API_BASE_URL) throw new ApiError("Layanan DockKey belum tersedia. Coba lagi sebentar.", "NOT_CONFIGURED");
  if (!isAllowedBaseUrl(API_BASE_URL)) throw new ApiError("Koneksi tidak aman. Coba lagi sebentar.", "INSECURE_BASE_URL");
  const { timeoutMs = REQUEST_TIMEOUT_MS, ...init } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        ...init.headers
      }
    });
    const body = (await response.json().catch(() => ({}))) as Partial<ApiEnvelope<T>> & ApiFailure;
    if (!response.ok) {
      const fallback = response.status === 429 ? "Terlalu banyak permintaan. Coba lagi sebentar." : `Permintaan gagal (${response.status}).`;
      throw new ApiError(body.error?.message ?? fallback, body.error?.code, response.status);
    }
    if (body.data === undefined) throw new ApiError("Respons layanan tidak valid.", "INVALID_RESPONSE", response.status);
    return body.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === "AbortError") throw new ApiError("Koneksi timeout. Periksa internet lalu coba lagi.", "TIMEOUT");
    throw new ApiError("Tidak dapat terhubung ke layanan DockKey. Periksa koneksi internet.", "NETWORK");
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

/** Image conversion modes. */
export type VectorizeMode = "production" | "preview" | "test";

/** Result of vectorize operation. */
export type VectorizeResult = { svg: string; bytes: number; mode: VectorizeMode; format: string };

/** Media info returned by the DockKey service. */
export type MediaInfo = {
  platform: "youtube" | "tiktok" | "instagram";
  title: string;
  author: string;
  durationSeconds: number;
  description?: string;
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

/** Resolve a YouTube/TikTok URL through the DockKey service. */
export function resolveMedia(url: string): Promise<MediaInfo> {
  return request<MediaInfo>("/api/v1/media/resolve", {
    method: "POST",
    body: JSON.stringify({ url }),
    timeoutMs: MEDIA_TIMEOUT_MS
  });
}

/** Alight Motion preset links found in a TikTok caption. */
export type PresetResult = {
  videoUrl: string;
  caption: string | null;
  author: string;
  links: Array<{ url: string; host: string; kind: "share" | "short" }>;
  found: boolean;
};

export function findPreset(url: string): Promise<PresetResult> {
  return request<PresetResult>("/api/v1/preset", {
    method: "POST",
    body: JSON.stringify({ url }),
    timeoutMs: MEDIA_TIMEOUT_MS
  });
}

/** Convert an image to SVG through the DockKey service. */
export function vectorizeImage(input: { image: string; filename?: string; mode?: VectorizeMode }): Promise<VectorizeResult> {
  return request<VectorizeResult>("/api/v1/vectorize", {
    method: "POST",
    body: JSON.stringify(input),
    timeoutMs: 90000
  });
}

/** Result of AI background removal: a base64 PNG. */
export type RemoveBgResult = { image: string; bytes: number; format: string; provider: string };

/** Remove an image background through the DockKey service. */
export function removeBackground(input: { image: string; filename?: string }): Promise<RemoveBgResult> {
  return request<RemoveBgResult>("/api/v1/remove-bg", {
    method: "POST",
    body: JSON.stringify(input),
    timeoutMs: 90000
  });
}


// ---------------------------------------------------------------------------
// Account, subscription & payments
// ---------------------------------------------------------------------------

export type AccountUser = { id: string; email: string; name: string; role: string; image?: string | null; createdAt?: string };
export type Plan = {
  code: string;
  name: string;
  priceIdr: number;
  interval: string;
  features: string[];
  toolLimits: Record<string, number>;
};
export type PlanLimitKey = "activation" | "media" | "removebg" | "vectorize";
export type UsageSnapshot = {
  key: PlanLimitKey;
  label: string;
  used: number;
  limit: number;
  remaining: number | null;
};
export type Entitlement = {
  planCode: string;
  planName: string;
  planStatus: string;
  currentPeriodEnd: string | null;
  unlimited: boolean;
  limits: Record<PlanLimitKey, number>;
  usage: UsageSnapshot[];
};
export type Payment = {
  id: string;
  providerRef: string;
  amountIdr: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  planCode?: string | null;
  planName?: string | null;
};
export type Subscription = {
  id: string;
  status: string;
  currentPeriodEnd: string | null;
  planCode: string;
  planName: string;
};

export type CompressionLevel = "low" | "recommended" | "extreme";

export type CompressDocumentResult = {
  data: string;
  format: "pdf";
  inputBytes: number;
  outputBytes: number;
  provider: string;
  level: CompressionLevel;
};

/**
 * Compresses a PDF through the DockKey service. `file` is the base64 document.
 * The daily `document` quota is charged once per request, even when the
 * provider chain fails over.
 */
export function compressDocument(input: {
  file: string;
  filename?: string;
  level?: CompressionLevel;
}): Promise<CompressDocumentResult> {
  return request<CompressDocumentResult>("/api/v1/document", {
    method: "POST",
    body: JSON.stringify(input),
    timeoutMs: 240000
  });
}

/** Public capability flags so the UI only shows what this deployment supports. */
export type Providers = {
  auth: { emailOtp: boolean; google: boolean };
  payments: boolean;
  tools: { media: boolean; removebg: boolean; vectorize: boolean; document: boolean };
  googleClientId?: string | null;
};

export function getProviders() {
  return request<Providers>("/api/v1/providers", { method: "GET" });
}

/** Requests a 6-digit sign-in code for any email address. */
export function requestLoginOtp(email: string) {
  return request<unknown>("/api/auth/email-otp/send-verification-otp", {
    method: "POST",
    body: JSON.stringify({ email, type: "sign-in" })
  });
}

/**
 * Verifies the OTP and returns the bearer token issued by Better Auth.
 * The token is sent back in the `set-auth-token` response header.
 */
export async function signInWithOtp(email: string, otp: string): Promise<{ token: string; user: AccountUser }> {
  if (!API_BASE_URL) throw new ApiError("Layanan DockKey belum tersedia. Coba lagi sebentar.", "NOT_CONFIGURED");
  if (!isAllowedBaseUrl(API_BASE_URL)) throw new ApiError("Koneksi tidak aman. Coba lagi sebentar.", "INSECURE_BASE_URL");
  const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/email-otp`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp })
  });
  const body = (await response.json().catch(() => ({}))) as { token?: string; user?: AccountUser; message?: string; code?: string };
  if (!response.ok) {
    throw new ApiError(body.message ?? "Kode masuk tidak valid.", body.code, response.status);
  }
  const token = response.headers.get("set-auth-token") ?? body.token;
  if (!token) throw new ApiError("Server tidak mengembalikan sesi. Coba lagi.", "NO_TOKEN", response.status);
  const user = body.user ?? (await loadSession(token));
  return { token, user };
}

/**
 * Signs in with a Google ID token obtained by the native Google Sign-In SDK.
 * Better Auth verifies the token against Google's JWKS (audience = client ID),
 * creates or links the user, and returns the DockKey session token.
 */
export async function signInWithGoogle(idToken: string): Promise<{ token: string; user: AccountUser }> {
  if (!API_BASE_URL) throw new ApiError("Layanan DockKey belum tersedia. Coba lagi sebentar.", "NOT_CONFIGURED");
  if (!isAllowedBaseUrl(API_BASE_URL)) throw new ApiError("Koneksi tidak aman. Coba lagi sebentar.", "INSECURE_BASE_URL");
  const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/social`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "google", idToken: { token: idToken } })
  });
  const body = (await response.json().catch(() => ({}))) as {
    token?: string;
    user?: AccountUser;
    message?: string;
    code?: string;
  };
  if (!response.ok) {
    throw new ApiError(body.message ?? "Masuk dengan Google gagal.", body.code, response.status);
  }
  const token = response.headers.get("set-auth-token") ?? body.token;
  if (!token) throw new ApiError("Server tidak mengembalikan sesi. Coba lagi.", "NO_TOKEN", response.status);
  const user = body.user ?? (await loadSession(token));
  return { token, user };
}

export async function loadSession(token: string): Promise<AccountUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` }
  });
  const body = (await response.json().catch(() => null)) as { user?: AccountUser } | null;
  if (!response.ok || !body?.user) throw new ApiError("Sesi tidak valid. Silakan masuk lagi.", "INVALID_SESSION", response.status);
  return body.user;
}

export function signOutAccount(token: string) {
  return fetch(`${API_BASE_URL}/api/auth/sign-out`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: "{}"
  }).catch(() => undefined);
}

export function getPlans() {
  return request<{ items: Plan[] }>("/api/v2/plans");
}

export function getSubscription() {
  return request<{ subscription: Subscription | null; payments: Payment[]; entitlement?: Entitlement }>("/api/v2/me/subscription");
}

export function getUsage() {
  return request<Entitlement>("/api/v2/me/usage");
}

export function getMyPayments() {
  return request<{ items: Payment[] }>("/api/v2/me/payments");
}

export function createCheckout(planCode: string) {
  return request<{ invoiceNumber: string; paymentUrl: string; expiresAt: string }>("/api/v2/payments/checkout", {
    method: "POST",
    body: JSON.stringify({ planCode })
  });
}
