/**
 * Minimal DockKey API client for the admin dashboard.
 *
 * The session cookie is set by the backend (cross-site, SameSite=None), so
 * every request uses `credentials: "include"`. No secret is stored here.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "https://dockkeybackend.vercel.app").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!response.ok) {
    const error = body?.error;
    throw new ApiError(response.status, error?.code ?? "HTTP_ERROR", error?.message ?? `Permintaan gagal (${response.status}).`);
  }
  return body;
}

export const api = {
  base: API_BASE,
  requestOtp: (email) => request("/api/v1/admin/otp", { method: "POST", body: JSON.stringify({ email }) }),
  requestLoginOtp: (email) =>
    request("/api/auth/email-otp/send-verification-otp", {
      method: "POST",
      body: JSON.stringify({ email, type: "sign-in" })
    }),
  signIn: (email, otp) =>
    request("/api/auth/sign-in/email-otp", { method: "POST", body: JSON.stringify({ email, otp }) }),
  session: () => request("/api/auth/get-session"),
  signOut: () => request("/api/auth/sign-out", { method: "POST", body: "{}" }),
  latestRelease: () => request("/api/v2/releases/latest"),
  releases: () => request("/api/v2/admin/releases"),
  publishRelease: (meta) => request("/api/v2/releases", { method: "POST", body: JSON.stringify(meta) }),
  plans: () => request("/api/v2/plans"),
  mySubscription: () => request("/api/v2/me/subscription"),
  myPayments: () => request("/api/v2/me/payments"),
  adminPayments: () => request("/api/v2/admin/payments"),
  checkout: (planCode) =>
    request("/api/v2/payments/checkout", { method: "POST", body: JSON.stringify({ planCode }) })
};
