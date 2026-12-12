import type { VercelRequest, VercelResponse } from "@vercel/node";
import { desc, eq } from "drizzle-orm";
import { getDatabase, payments, plans, subscriptions } from "@dockkey/db";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { requireSession } from "../session.js";

/**
 * GET /api/v2/me/payments
 * Payment history for the signed-in user (newest first).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const current = await requireSession(req, res);
  if (!current) return;

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur akun memerlukan cloud database.");

  const items = await db
    .select({
      id: payments.id,
      providerRef: payments.providerRef,
      amountIdr: payments.amountIdr,
      status: payments.status,
      paidAt: payments.paidAt,
      createdAt: payments.createdAt,
      planCode: plans.code,
      planName: plans.name
    })
    .from(payments)
    .leftJoin(subscriptions, eq(subscriptions.id, payments.subscriptionId))
    .leftJoin(plans, eq(plans.id, subscriptions.planId))
    .where(eq(payments.userId, current.id))
    .orderBy(desc(payments.createdAt))
    .limit(50);

  return res.status(200).json({ data: { items }, meta: { action: "me.payments" } });
}
