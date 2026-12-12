/**
 * Session helpers for protected endpoints.
 *
 * Sessions live in Better Auth (`/api/auth`). Protected handlers resolve the
 * caller from either the session cookie or `Authorization: Bearer <token>`.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth, isAdminEmail, type Auth } from "./auth.js";
import { errorResponse } from "./http.js";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export type SessionResult = { user: SessionUser; sessionId: string } | null;

function toHeaders(req: VercelRequest): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(key, item));
    else if (value !== undefined) headers.set(key, value);
  }
  return headers;
}

/** Resolves the current session, or null when the caller is anonymous. */
export async function resolveSession(req: VercelRequest, auth: Auth = getAuth()): Promise<SessionResult> {
  const result = await auth.api.getSession({ headers: toHeaders(req) });
  if (!result?.user) return null;
  const user = result.user as { id: string; email: string; name: string; role?: string };
  return {
    user: { id: user.id, email: user.email, name: user.name ?? "", role: user.role ?? "user" },
    sessionId: result.session?.id ?? ""
  };
}

/**
 * Resolves the session for optional-auth endpoints. Missing auth configuration
 * or an invalid token is treated as anonymous instead of failing the tool.
 */
export async function resolveOptionalSession(req: VercelRequest): Promise<SessionResult> {
  try {
    return await resolveSession(req);
  } catch {
    return null;
  }
}

/** Returns the session user or writes 401 and returns null. */
export async function requireSession(req: VercelRequest, res: VercelResponse): Promise<SessionUser | null> {
  let session: SessionResult;
  try {
    session = await resolveSession(req);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/DATABASE_URL|BETTER_AUTH_SECRET|Konfigurasi backend/.test(message)) {
      errorResponse(res, 503, "AUTH_NOT_CONFIGURED", "Autentikasi belum dikonfigurasi di server.");
      return null;
    }
    throw error;
  }
  if (!session) {
    errorResponse(res, 401, "UNAUTHORIZED", "Masuk terlebih dahulu.");
    return null;
  }
  return session.user;
}

/**
 * Returns the administrator or writes 401/403 and returns null. Admin access
 * requires both the `admin` role and an allow-listed email.
 */
export async function requireAdmin(req: VercelRequest, res: VercelResponse): Promise<SessionUser | null> {
  const user = await requireSession(req, res);
  if (!user) return null;
  if (user.role !== "admin" || !isAdminEmail(user.email)) {
    errorResponse(res, 403, "FORBIDDEN", "Akun ini tidak memiliki akses admin.");
    return null;
  }
  return user;
}
