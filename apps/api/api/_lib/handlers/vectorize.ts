import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError, getConfig } from "../config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";
import { enforceRateLimit } from "../rate-limit.js";
import { VectorizerError, vectorizeImage } from "../vectorize.js";
import { VectorizeInputError, VECTORIZE_MODES } from "../vectorize-core.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "../entitlements.js";

const requestSchema = z
  .object({
    image: z.string().min(1).max(4_500_000),
    filename: z.string().max(160).optional(),
    mode: z.enum(VECTORIZE_MODES).optional()
  })
  .strict();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
    }
    if (!(await enforceRateLimit(req, res, { prefix: "vectorize", limit: 4, windowSeconds: 60 }))) return;

    if (getConfig().VECTORIZE_MAINTENANCE === "true") {
      return errorResponse(res, 503, "VECTORIZE_MAINTENANCE", "Fitur Vector IMG/XML sedang dalam maintenance. Silakan coba lagi nanti.");
    }

    const daily = await checkDailyLimit(req, "vectorize");
    if (daily && !daily.allowed) return dailyLimitResponse(res, "vectorize", daily);

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "INVALID_REQUEST", "Kirim gambar PNG/JPG/WebP yang valid.");
    }

    const result = await vectorizeImage(parsed.data);
    // Mode "test" costs no provider credits, so it must not spend the user's
    // daily allowance either. Preview still costs a fraction of a credit.
    if (daily && result.mode !== "test") await recordUsage(daily.user, "vectorize", daily.limit);
    return res.status(200).json({
      data: { svg: result.svg, bytes: result.bytes, mode: result.mode, format: "svg" },
      meta: { action: "vectorize", credits: result.mode === "production" ? 1 : result.mode === "preview" ? 0.2 : 0 }
    });
  } catch (error) {
    if (error instanceof ConfigError) return errorResponse(res, 503, "BACKEND_MISCONFIGURED", "Layanan vektor belum dikonfigurasi di server.");
    if (error instanceof VectorizeInputError) return errorResponse(res, 422, "INVALID_IMAGE", error.message);
    if (error instanceof VectorizerError) return errorResponse(res, error.status, error.code, error.message);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
