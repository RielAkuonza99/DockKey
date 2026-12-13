/**
 * Minimal DockKey API client for the admin dashboard.
 *
 * The session cookie is set by the backend (cross-site, SameSite=None), but
 * some browsers block third-party cookies. The sign-in response also returns a
 * bearer token, which is kept for the tab session and used for every request.
 * No secret is baked into the bundle.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "https://dockkeybackend.vercel.app").replace(/\/+$/, "");
const TOKEN_KEY = "dockkey.admin.token";

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

let authToken = readToken();

export function setAuthToken(token) {
  authToken = token || null;
  try {
    if (authToken) window.sessionStorage.setItem(TOKEN_KEY, authToken);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage may be unavailable in private mode */
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(options.headers ?? {})
    },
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
    if (response.status === 401) setAuthToken(null);
    const error = body?.error;
    throw new ApiError(response.status, error?.code ?? "HTTP_ERROR", error?.message ?? `Permintaan gagal (${response.status}).`);
  }
  return body;
}

export const api = {
  base: API_BASE,
  hasToken: () => Boolean(authToken),
  requestOtp: (email) => request("/api/v1/admin/otp", { method: "POST", body: JSON.stringify({ email }) }),
  requestLoginOtp: (email) =>
    request("/api/auth/email-otp/send-verification-otp", {
      method: "POST",
      body: JSON.stringify({ email, type: "sign-in" })
    }),
  signIn: async (email, otp) => {
    const body = await request("/api/auth/sign-in/email-otp", {
      method: "POST",
      body: JSON.stringify({ email, otp })
    });
    if (body?.token) setAuthToken(body.token);
    return body;
  },
  session: () => request("/api/auth/get-session"),
  signOut: async () => {
    try {
      return await request("/api/auth/sign-out", { method: "POST", body: "{}" });
    } finally {
      setAuthToken(null);
    }
  },
  latestRelease: () => request("/api/v2/releases/latest"),
  releases: () => request("/api/v2/admin/releases"),
  publishRelease: (meta) => request("/api/v2/releases", { method: "POST", body: JSON.stringify(meta) }),
  plans: () => request("/api/v2/plans"),
  mySubscription: () => request("/api/v2/me/subscription"),
  myPayments: () => request("/api/v2/me/payments"),
  adminPayments: () => request("/api/v2/admin/payments"),
  adminUsers: () => request("/api/v2/admin/users"),
  adminSetUserPlan: (payload) => request("/api/v2/admin/plan", { method: "POST", body: JSON.stringify(payload) }),
  updateRelease: (payload) => request("/api/v2/admin/releases", { method: "PATCH", body: JSON.stringify(payload) }),
  checkout: (planCode) =>
    request("/api/v2/payments/checkout", { method: "POST", body: JSON.stringify({ planCode }) })
};
