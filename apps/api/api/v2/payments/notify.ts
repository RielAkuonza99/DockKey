import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDatabase, paymentEvents, payments, subscriptions, auditLogs } from "@dockkey/db";
import { getConfig } from "../../_lib/config.js";
import { errorResponse, setSecurityHeaders } from "../../_lib/http.js";
import { readRawBody } from "../../_lib/handler.js";
import { mapDokuStatus, verifyNotification } from "../../_lib/doku.js";

type DokuNotification = {
  order?: { invoice_number?: string; amount?: number };
  transaction?: { status?: string; date?: string; original_request_id?: string };
  channel?: { id?: string };
};

function header(req: VercelRequest, name: string): string | undefined {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

/**
 * POST /api/v2/payments/notify
 * DOKU HTTP notification. Verifies the signature over the raw body, then
 * updates the payment and subscription exactly once (idempotent by event key).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
  }

  const config = getConfig();
  if (!config.DOKU_CLIENT_ID || !config.DOKU_SECRET_KEY) {
    return errorResponse(res, 503, "PAYMENTS_DISABLED", "Pembayaran belum diaktifkan di server.");
  }
  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur pembayaran memerlukan cloud database.");

  const rawBody = await readRawBody(req);
  const target = (req.url ?? "/api/v2/payments/notify").split("?")[0];

  const valid = verifyNotification({
    secretKey: config.DOKU_SECRET_KEY,
    rawBody,
    clientId: config.DOKU_CLIENT_ID,
    signatureHeader: header(req, "signature"),
    clientIdHeader: header(req, "client-id"),
    requestIdHeader: header(req, "request-id"),
    timestampHeader: header(req, "request-timestamp"),
    target
  });
  if (!valid) return errorResponse(res, 401, "INVALID_SIGNATURE", "Tanda tangan notifikasi tidak valid.");

  let body: DokuNotification;
  try {
    body = JSON.parse(rawBody) as DokuNotification;
  } catch {
    return errorResponse(res, 400, "INVALID_REQUEST", "Body notifikasi tidak valid.");
  }

  const invoiceNumber = body.order?.invoice_number;
  if (!invoiceNumber) return errorResponse(res, 400, "INVALID_REQUEST", "invoice_number tidak ditemukan.");

  const status = mapDokuStatus(body.transaction?.status ?? "");
  const eventKey = createHash("sha256")
    .update(`${invoiceNumber}:${body.transaction?.status ?? ""}:${body.transaction?.date ?? ""}`)
    .digest("hex");

  // Idempotency: the unique event key makes duplicate notifications no-ops.
  const inserted = await db
    .insert(paymentEvents)
    .values({ id: eventKey, provider: "doku", eventKey, payload: body })
    .onConflictDoNothing()
    .returning({ id: paymentEvents.id });
  if (inserted.length === 0) return res.status(200).json({ ok: true, duplicate: true });

  const [payment] = await db.select().from(payments).where(eq(payments.providerRef, invoiceNumber)).limit(1);
  if (!payment) return res.status(200).json({ ok: true, ignored: "unknown-invoice" });

  await db
    .update(payments)
    .set({
      status,
      paidAt: status === "paid" ? new Date() : payment.paidAt,
      raw: body,
      updatedAt: new Date()
    })
    .where(eq(payments.id, payment.id));

  if (payment.subscriptionId) {
    if (status === "paid") {
      const start = new Date();
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      await db
        .update(subscriptions)
        .set({ status: "active", currentPeriodStart: start, currentPeriodEnd: end, updatedAt: new Date() })
        .where(eq(subscriptions.id, payment.subscriptionId));
    } else if (status === "failed") {
      await db
        .update(subscriptions)
        .set({ status: "failed", updatedAt: new Date() })
        .where(eq(subscriptions.id, payment.subscriptionId));
    }
  }

  await db.insert(auditLogs).values({
    actorId: payment.userId,
    action: "payment.notification",
    target: invoiceNumber,
    metadata: { status, channel: body.channel?.id ?? null }
  });

  return res.status(200).json({ ok: true, status });
}
