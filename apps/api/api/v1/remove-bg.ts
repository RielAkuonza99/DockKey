import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError } from "../_lib/config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../_lib/http.js";
import { enforceRateLimit } from "../_lib/rate-limit.js";
import { removeBackground, RemoveBgInputError, RemoveBgProviderError } from "../_lib/removebg.js";

const requestSchema = z
  .object({
    image: z.string().min(1).max(4_300_000),
    filename: z.string().max(160).optional()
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
    if (!(await enforceRateLimit(req, res, { prefix: "remove-bg", limit: 6, windowSeconds: 60 }))) return;

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, 400, "INVALID_REQUEST", "Kirim gambar PNG/JPG/WebP yang valid.");
    }

    const result = await removeBackground(parsed.data);
    return res.status(200).json({
      data: { image: result.image, bytes: result.bytes, format: result.format, provider: result.provider },
      meta: { action: "remove-bg" }
    });
  } catch (error) {
    if (error instanceof ConfigError) return errorResponse(res, 503, "REMOVEBG_DISABLED", "Fitur hapus latar belum diaktifkan di server.");
    if (error instanceof RemoveBgInputError) return errorResponse(res, 422, "INVALID_IMAGE", error.message);
    if (error instanceof RemoveBgProviderError) return errorResponse(res, error.status, error.code, error.message);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
