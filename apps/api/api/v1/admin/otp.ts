import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { getAuth, isAdminEmail } from "../../_lib/auth.js";
import { getConfig } from "../../_lib/config.js";
import { EmailDeliveryError, EmailNotConfiguredError } from "../../_lib/email.js";
import { enforceRateLimit } from "../../_lib/rate-limit.js";
import { applyCors, errorResponse, setSecurityHeaders } from "../../_lib/http.js";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254) }).strict();

/**
 * POST /api/v1/admin/otp
 * Requests a sign-in OTP for the administrator. Restricted to ADMIN_EMAILS and
 * rate-limited per IP; the response never reveals whether an address is allowed.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
  }

  const config = getConfig();
  if (!config.RESEND_API_KEY || !config.BETTER_AUTH_SECRET || !process.env.DATABASE_URL) {
    return errorResponse(res, 503, "AUTH_NOT_CONFIGURED", "Login admin belum dikonfigurasi di server.");
  }

  if (!(await enforceRateLimit(req, res, { prefix: "admin-otp", limit: 3, windowSeconds: 60 }))) return;

  const parsed = schema.safeParse(req.body);
  const generic = { data: { sent: true }, meta: { action: "admin.otp" } };
  if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Masukkan alamat email yang valid.");

  const email = parsed.data.email;
  if (!isAdminEmail(email)) {
    // Same shape as success to avoid disclosing the allow-list.
    return res.status(200).json(generic);
  }

  try {
    const auth = getAuth();
    await auth.api.sendVerificationOTP({ body: { email, type: "sign-in" } });
    return res.status(200).json(generic);
  } catch (error) {
    if (error instanceof EmailNotConfiguredError) {
      return errorResponse(res, 503, "EMAIL_NOT_CONFIGURED", "Pengiriman email belum dikonfigurasi.");
    }
    if (error instanceof EmailDeliveryError) {
      return errorResponse(res, 502, "EMAIL_FAILED", "Email OTP gagal dikirim. Coba lagi nanti.");
    }
    const message = error instanceof Error ? error.message : "";
    if (/too many|rate/i.test(message)) {
      return errorResponse(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan kode. Tunggu sebentar.");
    }
    console.error("[admin-otp] failed:", message);
    return errorResponse(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
  }
}
