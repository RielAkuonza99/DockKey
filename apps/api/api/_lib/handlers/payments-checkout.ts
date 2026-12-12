import type { VercelRequest, VercelResponse } from "@vercel/node";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDatabase, payments, plans, subscriptions, auditLogs } from "@dockkey/db";
import { randomUUID } from "node:crypto";
import { getConfig } from "../config.js";
import { errorResponse, setSecurityHeaders } from "../http.js";
import { requireSession } from "../session.js";
import { createCheckout } from "../doku.js";
import { ensurePlanCatalogue } from "../plans-catalogue.js";

const schema = z.object({ planCode: z.string().trim().min(1).max(40) }).strict();

/**
 * POST /api/v2/payments/checkout
 * Creates a DOKU checkout for a plan and records a pending payment.
 * Requires a signed-in user and a configured cloud database.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan POST untuk endpoint ini.");
  }

  const user = await requireSession(req, res);
  if (!user) return;

  const config = getConfig();
  if (!config.DOKU_CLIENT_ID || !config.DOKU_SECRET_KEY) {
    return errorResponse(res, 503, "PAYMENTS_DISABLED", "Pembayaran belum diaktifkan di server.");
  }
  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur pembayaran memerlukan cloud database.");

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Pilih paket yang valid.");

  await ensurePlanCatalogue(db);

  const [plan] = await db.select().from(plans).where(eq(plans.code, parsed.data.planCode)).limit(1);
  if (!plan || !plan.active) return errorResponse(res, 404, "PLAN_NOT_FOUND", "Paket tidak ditemukan.");

  const invoiceNumber = `DK-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const origin = process.env.DOCKKEY_API_ORIGIN ?? `https://${req.headers.host ?? "dockkeybackend.vercel.app"}`;
  const checkout = await createCheckout(
    { clientId: config.DOKU_CLIENT_ID, secretKey: config.DOKU_SECRET_KEY, baseUrl: config.DOKU_BASE_URL },
    {
      invoiceNumber,
      amountIdr: plan.priceIdr,
      customerName: user.name || user.email,
      customerEmail: user.email,
      callbackUrl: `${origin}/api/v2/payments/notify`,
      redirectUrl: config.DOCKKEY_APP_ORIGIN || undefined,
      lineItemName: plan.name
    }
  );

  const subscriptionId = randomUUID();
  await db.insert(subscriptions).values({
    id: subscriptionId,
    userId: user.id,
    planId: plan.id,
    status: "pending",
    provider: "doku",
    providerRef: invoiceNumber
  });
  await db.insert(payments).values({
    id: randomUUID(),
    userId: user.id,
    subscriptionId,
    provider: "doku",
    providerRef: invoiceNumber,
    amountIdr: plan.priceIdr,
    status: "pending"
  });
  await db.insert(auditLogs).values({
    actorId: user.id,
    action: "payment.checkout",
    target: invoiceNumber,
    metadata: { plan: plan.code, amount: plan.priceIdr }
  });

  return res.status(201).json({
    data: { invoiceNumber, paymentUrl: checkout.paymentUrl, expiresAt: checkout.expiresAt },
    meta: { action: "payment.checkout" }
  });
}
