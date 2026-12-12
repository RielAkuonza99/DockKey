import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getEntitlement } from "../entitlements.js";
import { errorResponse, methodNotAllowed, setSecurityHeaders } from "../http.js";
import { requireSession } from "../session.js";

/**
 * GET /api/v2/me/usage
 * Effective plan plus today's per-tool usage for the signed-in user.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setSecurityHeaders(res);
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const user = await requireSession(req, res);
  if (!user) return;

  const entitlement = await getEntitlement(user.id);
  return res.status(200).json({ data: entitlement, meta: { action: "me.usage" } });
}
