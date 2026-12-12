import type { VercelRequest, VercelResponse } from "@vercel/node";
import { desc, eq } from "drizzle-orm";
import { getDatabase, payments, subscriptions, plans } from "@dockkey/db";
import { errorResponse, setSecurityHeaders } from "../http.js";
import { requireSession } from "../session.js";
import { getEntitlement } from "../entitlements.js";

/**
 * GET /api/v2/me/subscription
 * Current subscription, today's entitlements and recent payments.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan GET untuk endpoint ini.");
  }
  const user = await requireSession(req, res);
  if (!user) return;

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur akun memerlukan cloud database.");

  const [subscription] = await db
    .select({
      id: subscriptions.id,
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      planCode: plans.code,
      planName: plans.name
    })
    .from(subscriptions)
    .innerJoin(plans, eq(plans.id, subscriptions.planId))
    .where(eq(subscriptions.userId, user.id))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  const history = await db
    .select({ id: payments.id, amountIdr: payments.amountIdr, status: payments.status, paidAt: payments.paidAt, providerRef: payments.providerRef })
    .from(payments)
    .where(eq(payments.userId, user.id))
    .orderBy(desc(payments.createdAt))
    .limit(10);

  const entitlement = await getEntitlement(user.id);

  return res.status(200).json({
    data: { subscription: subscription ?? null, payments: history, entitlement },
    meta: { action: "me.subscription" }
  });
}
