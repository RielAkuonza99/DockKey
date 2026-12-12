import type { VercelRequest, VercelResponse } from "@vercel/node";
import { desc, eq, sql } from "drizzle-orm";
import { getDatabase, payments, plans, subscriptions, user } from "@dockkey/db";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { requireAdmin } from "../session.js";

/**
 * GET /api/v2/admin/payments
 * Payment history across all users plus simple revenue totals.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur pembayaran memerlukan cloud database.");

  const items = await db
    .select({
      id: payments.id,
      providerRef: payments.providerRef,
      amountIdr: payments.amountIdr,
      status: payments.status,
      paidAt: payments.paidAt,
      createdAt: payments.createdAt,
      email: user.email,
      name: user.name,
      planCode: plans.code,
      planName: plans.name
    })
    .from(payments)
    .leftJoin(user, eq(user.id, payments.userId))
    .leftJoin(subscriptions, eq(subscriptions.id, payments.subscriptionId))
    .leftJoin(plans, eq(plans.id, subscriptions.planId))
    .orderBy(desc(payments.createdAt))
    .limit(100);

  const [totals] = await db
    .select({
      paidCount: sql<number>`count(*) filter (where ${payments.status} = 'paid')`.mapWith(Number),
      paidIdr: sql<number>`coalesce(sum(${payments.amountIdr}) filter (where ${payments.status} = 'paid'), 0)`.mapWith(Number),
      pendingCount: sql<number>`count(*) filter (where ${payments.status} = 'pending')`.mapWith(Number)
    })
    .from(payments);

  return res.status(200).json({ data: { items, totals }, meta: { action: "admin.payments" } });
}
