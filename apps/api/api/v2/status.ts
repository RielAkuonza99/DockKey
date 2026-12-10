import type { VercelRequest, VercelResponse } from "@vercel/node";
import { sql } from "drizzle-orm";
import { errorResponse, setSecurityHeaders } from "../_lib/http.js";
import { getDatabase, isCloudEnabled } from "@dockkey/db";

/**
 * Cloud capability probe. Safe to call without a database: reports whether the
 * optional cloud layer (accounts, subscriptions, sync, admin) is active.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return errorResponse(res, 405, "METHOD_NOT_ALLOWED", "Gunakan GET untuk endpoint ini.");
  }

  const cloud = isCloudEnabled();
  let database: "disabled" | "up" | "down" = "disabled";

  if (cloud) {
    try {
      const db = getDatabase();
      if (!db) {
        database = "down";
      } else {
        await db.execute(sql`select 1`);
        database = "up";
      }
    } catch {
      database = "down";
    }
  }

  return res.status(200).json({
    data: {
      status: "ok",
      service: "dockkey-api",
      version: "3.0.0-beta",
      cloud,
      database
    },
    meta: { action: "cloud-status" }
  });
}
