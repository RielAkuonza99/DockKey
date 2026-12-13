/**
 * Daily per-user entitlements.
 *
 * Every paid tier stores its limits in `plans.tool_limits`. A limit of `-1`
 * means unlimited. Counters are stored per user, tool family and UTC day.
 *
 * Tool families are deliberately provider-agnostic: when a request fails over
 * from one upstream provider to another (e.g. FastSaver -> APIPedia), the user
 * is charged at most once for that request. Switching providers therefore
 * never resets or duplicates the remaining daily allowance.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDatabase, plans, subscriptions, usageCounters } from "@dockkey/db";
import { errorResponse } from "./http.js";
import { resolveOptionalSession, type SessionUser } from "./session.js";

export type UsageKey = "activation" | "media" | "removebg" | "vectorize" | "document" | "preset";

export const USAGE_KEYS: UsageKey[] = ["activation", "media", "removebg", "vectorize", "document", "preset"];

export const usageLabels: Record<UsageKey, string> = {
  activation: "Aktivasi",
  media: "Downloader",
  removebg: "Hapus latar",
  vectorize: "Vektor",
  document: "Kompres dokumen",
  preset: "Preset AM"
};

/** Safe fallback when the catalogue cannot be read or a plan has no entry. */
export const FREE_LIMITS: Record<UsageKey, number> = {
  activation: 3,
  media: 3,
  removebg: 2,
  vectorize: 1,
  document: 1,
  preset: 1
};

export type UsageSnapshot = {
  key: UsageKey;
  label: string;
  used: number;
  limit: number;
  remaining: number | null;
};

export type Entitlement = {
  planCode: string;
  planName: string;
  planStatus: string;
  currentPeriodEnd: string | null;
  unlimited: boolean;
  limits: Record<UsageKey, number>;
  usage: UsageSnapshot[];
};

export function todayPeriod(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Normalizes an arbitrary JSON object into the four known limits. */
export function normalizeLimits(raw: unknown): Record<UsageKey, number> {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const limits = { ...FREE_LIMITS };
  for (const key of USAGE_KEYS) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) limits[key] = Math.trunc(value);
  }
  return limits;
}

export function isUnlimited(limits: Record<UsageKey, number>): boolean {
  return USAGE_KEYS.every((key) => limits[key] < 0);
}

export function remainingFor(limit: number, used: number): number | null {
  if (limit < 0) return null;
  return Math.max(0, limit - used);
}

/**
 * Loads the effective plan, limits and today's usage for a user. Falls back to
 * the Free tier when the subscription is missing, expired or not active.
 */
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const db = getDatabase();
  if (!db) {
    const limits = normalizeLimits({});
    return {
      planCode: "free",
      planName: "Free",
      planStatus: "active",
      currentPeriodEnd: null,
      unlimited: false,
      limits,
      usage: buildUsage(limits, {})
    };
  }

  const [subscription] = await db
    .select({
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      planCode: plans.code,
      planName: plans.name,
      toolLimits: plans.toolLimits
    })
    .from(subscriptions)
    .innerJoin(plans, eq(plans.id, subscriptions.planId))
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active")))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  const now = Date.now();
  const active =
    subscription &&
    (!subscription.currentPeriodEnd || new Date(subscription.currentPeriodEnd).getTime() > now);

  const planCode = active ? subscription.planCode : "free";
  const planName = active ? subscription.planName : "Free";
  const limits = normalizeLimits(active ? subscription.toolLimits : {});

  const rows = await db
    .select({ tool: usageCounters.tool, used: usageCounters.used })
    .from(usageCounters)
    .where(and(eq(usageCounters.userId, userId), eq(usageCounters.period, todayPeriod())));

  const usedByKey: Partial<Record<UsageKey, number>> = {};
  for (const row of rows) {
    if ((USAGE_KEYS as string[]).includes(row.tool)) {
      usedByKey[row.tool as UsageKey] = row.used;
    }
  }

  return {
    planCode,
    planName,
    planStatus: active ? subscription.status : "free",
    currentPeriodEnd: active ? (subscription.currentPeriodEnd?.toISOString() ?? null) : null,
    unlimited: isUnlimited(limits),
    limits,
    usage: buildUsage(limits, usedByKey)
  };
}

function buildUsage(limits: Record<UsageKey, number>, used: Partial<Record<UsageKey, number>>): UsageSnapshot[] {
  return USAGE_KEYS.map((key) => {
    const limit = limits[key];
    const value = used[key] ?? 0;
    return {
      key,
      label: usageLabels[key],
      used: value,
      limit,
      remaining: remainingFor(limit, value)
    };
  });
}

export type LimitCheck = {
  allowed: boolean;
  used: number;
  limit: number;
  user: SessionUser;
};

/**
 * Reads the caller's session and checks today's counter. Anonymous callers are
 * not blocked here (they are still protected by the IP rate limiter); signed-in
 * users get the per-account daily quota.
 */
export async function checkDailyLimit(req: VercelRequest, key: UsageKey): Promise<LimitCheck | null> {
  const session = await resolveOptionalSession(req);
  if (!session) return null;

  const db = getDatabase();
  if (!db) return { allowed: true, used: 0, limit: -1, user: session.user };

  const entitlement = await getEntitlement(session.user.id);
  const entry = entitlement.usage.find((item) => item.key === key);
  const used = entry?.used ?? 0;
  const limit = entitlement.limits[key];
  return { allowed: limit < 0 || used < limit, used, limit, user: session.user };
}

/** Writes the standard "quota exhausted" response. */
export function dailyLimitResponse(res: VercelResponse, key: UsageKey, check: LimitCheck) {
  res.setHeader("X-Daily-Limit", String(check.limit));
  res.setHeader("X-Daily-Remaining", "0");
  return errorResponse(
    res,
    429,
    "DAILY_LIMIT",
    `Batas harian ${usageLabels[key]} sudah habis. Coba lagi besok.`
  );
}

/** Records one successful request. Failures never break the tool response. */
export async function recordUsage(user: SessionUser, key: UsageKey, limit: number): Promise<void> {
  const db = getDatabase();
  if (!db) return;
  const period = todayPeriod();
  const limitValue = limit < 0 ? null : limit;
  try {
    await db
      .insert(usageCounters)
      .values({ userId: user.id, tool: key, period, used: 1, limitValue })
      .onConflictDoUpdate({
        target: [usageCounters.userId, usageCounters.tool, usageCounters.period],
        set: {
          used: sql`${usageCounters.used} + 1`,
          limitValue,
          updatedAt: new Date()
        }
      });
  } catch (error) {
    console.error("[usage] failed to record:", error instanceof Error ? error.message : error);
  }
}
