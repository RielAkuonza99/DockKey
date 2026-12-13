import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { ConfigError } from "../config.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../http.js";
import {
  compressDocument,
  convertDocument,
  DocumentInputError,
  DocumentProviderError
} from "../document.js";
import { enforceRateLimit } from "../rate-limit.js";
import { checkDailyLimit, dailyLimitResponse, recordUsage } from "../entitlements.js";

const requestSchema = z
  .object({
    action: z.enum(["compress", "convert"]).optional(),
    file: z.string().min(1),
    filename: z.string().max(160).optional(),
    level: z.enum(["low", "recommended", "extreme"]).optional(),
    conversion: z.string().trim().max(40).optional()
  })
  .strict();

/**
 * POST /api/v1/document
 *   action "compress" (default) → shrink a PDF (iLoveAPI → CloudConvert)
 *   action "convert"            → PDF↔Word/Excel/PowerPoint/JPG
 *
 * Both are charged once to the `document` daily family, even when the provider
 * chain fails over.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
    }
    if (!(await enforceRateLimit(req, res, { prefix: "document-compress", limit: 4, windowSeconds: 60 }))) return;

    const daily = await checkDailyLimit(req, "document");
    if (daily && !daily.allowed) return dailyLimitResponse(res, "document", daily);

    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Kirim berkas yang valid.");

    if (parsed.data.action === "convert") {
      const result = await convertDocument({
        file: parsed.data.file,
        filename: parsed.data.filename,
        conversion: parsed.data.conversion
      });
      if (daily) await recordUsage(daily.user, "document", daily.limit);
      return res.status(200).json({
        data: result,
        meta: { action: "document.convert", provider: result.provider }
      });
    }

    const result = await compressDocument(parsed.data);
    if (daily) await recordUsage(daily.user, "document", daily.limit);
    return res.status(200).json({
      data: result,
      meta: { action: "document.compress", provider: result.provider }
    });
  } catch (error) {
    if (error instanceof ConfigError) {
      return errorResponse(res, 503, "DOCUMENT_DISABLED", "Layanan dokumen belum diaktifkan di server.");
    }
    if (error instanceof DocumentInputError) return errorResponse(res, 422, "INVALID_DOCUMENT", error.message);
    if (error instanceof DocumentProviderError) return errorResponse(res, error.status, error.code, error.message);
    console.error("[document] request failed:", error instanceof Error ? error.message : error);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
