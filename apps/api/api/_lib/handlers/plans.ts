import type { VercelRequest, VercelResponse } from "@vercel/node";
import { asc, eq } from "drizzle-orm";
import { getDatabase, plans } from "@dockkey/db";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { ensurePlanCatalogue } from "../plans-catalogue.js";

/**
 * GET /api/v2/plans
 * Public pricing catalogue. Only active plans are exposed.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  const db = getDatabase();
  if (!db) return errorResponse(res, 503, "CLOUD_DISABLED", "Katalog paket belum tersedia.");

  await ensurePlanCatalogue(db);

  const items = await db
    .select({
      code: plans.code,
      name: plans.name,
      priceIdr: plans.priceIdr,
      interval: plans.interval,
      features: plans.features,
      toolLimits: plans.toolLimits
    })
    .from(plans)
    .where(eq(plans.active, true))
    .orderBy(asc(plans.priceIdr));

  return res.status(200).json({ data: { items }, meta: { action: "plans.list" } });
}
