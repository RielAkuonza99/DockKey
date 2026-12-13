import { randomUUID } from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDatabase, plans, subscriptions, user } from "@dockkey/db";
import { applyCors, errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { requireAdmin } from "../session.js";
import { ensurePlanCatalogue } from "../plans-catalogue.js";
import { normalizeLimits } from "../entitlements.js";

const bodySchema = z
  .object({
    userId: z.string().min(1).max(64),
    planCode: z.string().min(1).max(40),
    /** Explicit period length; defaults to the plan interval (week=7, month=30). */
    days: z.coerce.number().int().min(1).max(3650).optional(),
    note: z.string().max(200).optional()
  })
  .strict();

function periodDays(interval: string, days?: number): number {
  if (days) return days;
  return interval === "week" ? 7 : 30;
}

/**
 * POST /api/v2/admin/users/plan
 * Grants or revokes a plan by hand — the fallback for manual payments while the
 * DOKU merchant account is inactive. Admin session required.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Fitur akun memerlukan cloud database.");

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) return errorResponse(res, 400, "INVALID_REQUEST", "Kirim userId dan planCode yang valid.");
  const { userId, planCode, days } = parsed.data;

  await ensurePlanCatalogue(db);

  const [target] = await db.select({ id: user.id, email: user.email }).from(user).where(eq(user.id, userId)).limit(1);
  if (!target) return errorResponse(res, 404, "USER_NOT_FOUND", "Pengguna tidak ditemukan.");

  const [plan] = await db.select().from(plans).where(eq(plans.code, planCode)).limit(1);
  if (!plan) return errorResponse(res, 404, "PLAN_NOT_FOUND", "Paket tidak ditemukan.");

  const now = new Date();
  // Only one active subscription per user: close the previous ones first.
  await db
    .update(subscriptions)
    .set({ status: "canceled", cancelAtPeriodEnd: false, updatedAt: now })
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active")));

  if (plan.code === "free") {
    return res.status(200).json({
      data: { userId, planCode: "free", planName: plan.name, currentPeriodEnd: null, limits: normalizeLimits({}) },
      meta: { action: "admin.user-plan" }
    });
  }

  const lengthDays = periodDays(plan.interval, days);
  const periodEnd = new Date(now.getTime() + lengthDays * 24 * 60 * 60 * 1000);

  await db.insert(subscriptions).values({
    id: `sub_${randomUUID()}`,
    userId,
    planId: plan.id,
    status: "active",
    provider: "manual",
    providerRef: parsed.data.note ?? `admin:${admin.id}`,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false
  });

  return res.status(200).json({
    data: {
      userId,
      planCode: plan.code,
      planName: plan.name,
      currentPeriodEnd: periodEnd.toISOString(),
      days: lengthDays,
      limits: normalizeLimits(plan.toolLimits)
    },
    meta: { action: "admin.user-plan" }
  });
}
