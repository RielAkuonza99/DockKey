import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError } from "./config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "./http.js";
import { enforceRateLimit } from "./rate-limit.js";
import { callAmApi, ProviderError } from "./provider.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "./entitlements.js";

const requestSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), magicLink: z.string().trim().url().optional() }).strict();

/**
 * Reads the exact request body. Vercel parses JSON bodies by default, in which
 * case `req.body` is already an object and is re-serialized; secrets are never
 * echoed back, so only the shape can differ from the original bytes.
 */
export async function readRawBody(req: VercelRequest): Promise<string> {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  if (req.body !== undefined && req.body !== null) return JSON.stringify(req.body);
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks).toString("utf8");
}

export async function generatorHandler(req: VercelRequest, res: VercelResponse, action: "send" | "verify") {
  setSecurityHeaders(res);
  applyCors(req, res);
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
    }
    if (!(await enforceRateLimit(req, res))) return;
    const daily = await checkDailyLimit(req, "activation");
    if (daily && !daily.allowed) return dailyLimitResponse(res, "activation", daily);
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Periksa alamat email dan data permintaan.");
    if (action === "verify" && !parsed.data.magicLink) return errorResponse(res, 400, "MAGIC_LINK_REQUIRED", "Tempel magic link dari email Alight Motion.");
    const result = await callAmApi(action, parsed.data.email, parsed.data.magicLink);
    if (!result.success) return errorResponse(res, 502, "PROVIDER_REJECTED", result.message);
    if (daily) await recordUsage(daily.user, "activation", daily.limit);
    return res.status(200).json({
      data: {
        success: true,
        status: result.status,
        email: result.email,
        message: result.message
      },
      meta: { action }
    });
  } catch (error) {
    if (error instanceof ConfigError) return errorResponse(res, 503, "BACKEND_MISCONFIGURED", "Backend belum dikonfigurasi dengan benar.");
    if (error instanceof ProviderError) return errorResponse(res, error.status, error.code, error.message);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
