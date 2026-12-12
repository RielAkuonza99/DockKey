/**
 * Transactional email for admin OTP.
 *
 * Uses the Resend HTTP API (no SMTP sockets on serverless functions). The API
 * key stays server-side; nothing here is safe to import from client code.
 */
import { getConfig } from "./config.js";

export class EmailNotConfiguredError extends Error {
  constructor(message = "Pengiriman email belum dikonfigurasi (RESEND_API_KEY kosong).") {
    super(message);
    this.name = "EmailNotConfiguredError";
  }
}

export class EmailDeliveryError extends Error {
  constructor(message = "Email gagal dikirim.") {
    super(message);
    this.name = "EmailDeliveryError";
  }
}

export function isEmailConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.RESEND_API_KEY);
}

function fromAddress(env: NodeJS.ProcessEnv = process.env): string {
  const configured = (env.RESEND_FROM ?? "").trim();
  if (!configured) return "DockKey <onboarding@resend.dev>";
  return configured.includes("<") ? configured : `DockKey <${configured}>`;
}

function otpSubject(type: string): string {
  switch (type) {
    case "email-verification":
      return "Verifikasi email admin DockKey";
    case "forget-password":
      return "Kode reset password DockKey";
    case "change-email":
      return "Konfirmasi perubahan email DockKey";
    default:
      return "Kode masuk admin DockKey";
  }
}

function otpHtml(otp: string, type: string): string {
  return `<!doctype html>
<html lang="id"><body style="margin:0;background:#0b0f14;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#e6edf3">
  <div style="max-width:480px;margin:0 auto;padding:32px 24px">
    <p style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#7dd3fc;margin:0 0 20px">DockKey Admin</p>
    <h1 style="font-size:22px;line-height:1.3;margin:0 0 12px">${otpSubject(type)}</h1>
    <p style="font-size:15px;line-height:1.6;color:#9fb0c0;margin:0 0 24px">
      Masukkan kode berikut di halaman masuk admin. Kode berlaku beberapa menit dan hanya dapat dipakai sekali.
    </p>
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:34px;letter-spacing:.32em;font-weight:700;background:#131a22;border:1px solid #22303d;border-radius:14px;padding:18px 20px;text-align:center">${otp}</div>
    <p style="font-size:13px;line-height:1.6;color:#6b7c8c;margin:24px 0 0">
      Abaikan email ini jika Anda tidak meminta kode. Jangan bagikan kode ini kepada siapa pun.
    </p>
  </div>
</body></html>`;
}

function otpText(otp: string, type: string): string {
  return `${otpSubject(type)}\n\nKode: ${otp}\n\nBerlaku beberapa menit dan hanya sekali pakai. Abaikan email ini jika Anda tidak meminta kode.`;
}

export type SendOtpInput = { to: string; otp: string; type: string };

/** Sends an OTP email through Resend. Throws on failure so failures are visible. */
export async function sendOtpEmail({ to, otp, type }: SendOtpInput, env: NodeJS.ProcessEnv = process.env): Promise<void> {
  if (!env.RESEND_API_KEY) throw new EmailNotConfiguredError();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromAddress(env),
      to: [to],
      subject: otpSubject(type),
      html: otpHtml(otp, type),
      text: otpText(otp, type)
    })
  });

  if (!response.ok) {
    let detail = "";
    try {
      const body = (await response.json()) as { message?: string; name?: string };
      detail = body?.message ?? body?.name ?? "";
    } catch {
      detail = await response.text().catch(() => "");
    }
    // Never log the recipient address or the OTP itself.
    console.error(`[email] Resend rejected the message (status ${response.status}): ${detail.slice(0, 200)}`);
    throw new EmailDeliveryError();
  }
}

/** Public config probe used by /api/v1/health; never returns secret values. */
export function emailStatus(env: NodeJS.ProcessEnv = process.env) {
  const config = getConfig(env);
  return {
    configured: isEmailConfigured(env),
    from: config.RESEND_FROM ? "custom" : "resend-sandbox"
  };
}
