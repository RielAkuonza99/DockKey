import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use GET" } });
  }
  // Booleans only: never reveal secret values.
  const env = process.env;
  return res.status(200).json({
    data: {
      status: "ok",
      service: "dockkey-api",
      version: "3.0.0-beta",
      mode: env.APP_MODE === "central" ? "central" : "selfhost",
      configured: {
        provider: Boolean(env.AM_API_KEY),
        rateLimit: Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN),
        fastsaver: Boolean(env.FASTSAVER_API_KEY || env.FASTSEVER_API),
        apipedia: Boolean(env.APIPEDIA_API),
        interapi: Boolean(env.INTERAPI_API_KEY),
        ilove: Boolean(env.ILOVE_ID && env.ILOVE_TOKEN),
        cloudconvert: Boolean(env.CLOUDCONVERT_API),
        removebg: Boolean(env.CUOUTLABS_API || env.USEKNOCKOUT_API || (env.ILOVE_ID && env.ILOVE_TOKEN)),
        google: Boolean(env.GOOGLE_CLIENT_ID),
        vectorizer: Boolean(env.VECTORIZER_API_ID && env.VECTORIZER_API_SECRET),
        database: Boolean(env.DATABASE_URL),
        auth: Boolean(env.BETTER_AUTH_SECRET && env.DATABASE_URL),
        emailOtp: Boolean(env.RESEND_API_KEY),
        storage: Boolean(env.DBBYTE_API_KEY),
        payments: Boolean(env.DOKU_CLIENT_ID && env.DOKU_SECRET_KEY)
      }
    }
  });
}
