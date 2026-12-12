/**
 * Better Auth handler.
 *
 * Vercel's catch-all routing only matched a single path segment in this
 * deployment, so `/api/auth/sign-in/email-otp` (multi-segment) never reached
 * `[...all].ts`. This fixed-name function is the target of a rewrite that
 * forwards the original auth path as `?authPath=...`, which is then rebuilt
 * into the correct URL for Better Auth.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth } from "../_lib/auth.js";
import { ConfigError } from "../_lib/config.js";
import { applyCors, setSecurityHeaders } from "../_lib/http.js";

function targetUrl(req: VercelRequest): string {
  const host = req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost";
  const proto = req.headers["x-forwarded-proto"] ?? "https";
  const raw = Array.isArray(req.query.authPath) ? req.query.authPath.join("/") : String(req.query.authPath ?? "");
  const authPath = raw.replace(/^\/+|\/+$/g, "");
  const path = authPath ? `/api/auth/${authPath}` : (req.url ?? "/api/auth");
  const query = (req.url ?? "").split("?")[1];
  return `${proto}://${host}${path}${query ? `?${query}` : ""}`;
}

async function toWebRequest(req: VercelRequest): Promise<Request> {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(key, item));
    else if (value !== undefined) headers.set(key, value);
  }
  const method = req.method ?? "GET";
  const hasBody = method !== "GET" && method !== "HEAD";
  let body: string | undefined;
  if (hasBody) {
    body = typeof req.body === "string" ? req.body : req.body == null ? undefined : JSON.stringify(req.body);
    headers.delete("content-length");
  }
  return new Request(targetUrl(req), { method, headers, body });
}

async function sendWebResponse(res: VercelResponse, response: Response) {
  res.status(response.status);
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    res.setHeader(key, value);
  });
  const cookies = response.headers.getSetCookie?.() ?? [];
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength) res.end(buffer);
  else res.end();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    const auth = getAuth();
    const response = await auth.handler(await toWebRequest(req));
    return sendWebResponse(res, response);
  } catch (error) {
    if (error instanceof ConfigError || (error instanceof Error && /DATABASE_URL|BETTER_AUTH_SECRET/.test(error.message))) {
      return res.status(503).json({
        error: { code: "AUTH_NOT_CONFIGURED", message: "Autentikasi belum dikonfigurasi di server." }
      });
    }
    console.error("[auth] handler failed:", error instanceof Error ? error.message : error);
    return res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan internal." } });
  }
}
