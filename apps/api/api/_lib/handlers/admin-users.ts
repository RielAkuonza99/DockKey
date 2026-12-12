import type { VercelRequest, VercelResponse } from "@vercel/node";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDatabase, plans, subscriptions, usageCounters, user } from "@dockkey/db";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { requireAdmin } from "../session.js";
import { todayPeriod } from "../entitlements.js";

/**
 * GET /api/v2/admin/users
 * User directory with the active plan and today's usage counters.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur akun memerlukan cloud database.");

  const period = todayPeriod();

  const users = await db
    .select({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role,
      createdAt: user.createdAt
    })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(200);

  const activeSubscriptions = await db
    .select({
      userId: subscriptions.userId,
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      planCode: plans.code,
      planName: plans.name
    })
    .from(subscriptions)
    .innerJoin(plans, eq(plans.id, subscriptions.planId))
    .where(eq(subscriptions.status, "active"))
    .orderBy(desc(subscriptions.createdAt));

  const planByUser = new Map<string, (typeof activeSubscriptions)[number]>();
  for (const row of activeSubscriptions) {
    if (!planByUser.has(row.userId)) planByUser.set(row.userId, row);
  }

  const counters = await db
    .select({
      userId: usageCounters.userId,
      tool: usageCounters.tool,
      used: usageCounters.used
    })
    .from(usageCounters)
    .where(eq(usageCounters.period, period))
    .orderBy(asc(usageCounters.tool));

  const usageByUser = new Map<string, Record<string, number>>();
  for (const row of counters) {
    const current = usageByUser.get(row.userId) ?? {};
    current[row.tool] = row.used;
    usageByUser.set(row.userId, current);
  }

  const [totals] = await db
    .select({
      totalUsers: sql<number>`count(*)`.mapWith(Number),
      admins: sql<number>`count(*) filter (where ${user.role} = 'admin')`.mapWith(Number)
    })
    .from(user);

  const items = users.map((row) => {
    const plan = planByUser.get(row.id);
    const expired = plan?.currentPeriodEnd ? new Date(plan.currentPeriodEnd).getTime() <= Date.now() : false;
    return {
      ...row,
      planCode: plan && !expired ? plan.planCode : "free",
      planName: plan && !expired ? plan.planName : "Free",
      usage: usageByUser.get(row.id) ?? {}
    };
  });

  return res.status(200).json({
    data: { items, totals: { totalUsers: totals?.totalUsers ?? items.length, admins: totals?.admins ?? 0 }, period },
    meta: { action: "admin.users" }
  });
}
