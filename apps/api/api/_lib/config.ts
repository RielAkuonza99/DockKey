import { z } from "zod";

const schema = z.object({
  APP_MODE: z.enum(["central", "selfhost"]).default("selfhost"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  AM_API_KEY: z.string().default(""),
  AM_API_BASE_URL: z.string().url().default("https://am-api-service.vercel.app"),
  AM_API_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(20000),
  UPSTASH_REDIS_REST_URL: z.string().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().default(""),
  RATE_LIMIT_REQUESTS: z.coerce.number().int().min(1).max(100).default(5),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().min(1).max(3600).default(60),

  // Media providers — FastSaver (primary) → APIPedia → InterAPI (failover).
  // Keys are server-side only. FASTSEVER_API is accepted as a legacy alias of
  // FASTSAVER_API_KEY so either env name works.
  FASTSAVER_API_URL: z.string().url().default("https://api.fastsaver.io"),
  FASTSAVER_API_KEY: z.string().default(""),
  FASTSEVER_API: z.string().default(""),
  INTERAPI_API_URL: z.string().url().default("https://api.interapi.dev"),
  INTERAPI_API_KEY: z.string().default(""),
  APIPEDIA_API: z.string().default(""),
  APIPEDIA_API_URL: z.string().url().default("https://api.apipedia.id"),
  MEDIA_PROVIDER_TIMEOUT_MS: z.coerce.number().int().min(5000).max(90000).default(60000),

  // Remove Background — Cutout Labs → useknockout → iLoveAPI Image (failover).
  CUOUTLABS_API: z.string().default(""),
  CUOUTLABS_API_URL: z.string().url().default("https://api.cutoutlabs.com"),
  USEKNOCKOUT_API: z.string().default(""),
  USEKNOCKOUT_API_URL: z.string().url().default("https://useknockout--api.modal.run"),
  REMOVEBG_MAX_IMAGE_BYTES: z.coerce.number().int().min(65536).max(10_000_000).default(3_000_000),
  REMOVEBG_TIMEOUT_MS: z.coerce.number().int().min(5000).max(120000).default(60000),

  // iLoveAPI (PDF & Image REST). The console copy sometimes carries a trailing
  // dot; normalizeProjectKey strips it before use.
  ILOVE_ID: z.string().default(""),
  ILOVE_TOKEN: z.string().default(""),
  ILOVE_API_URL: z.string().url().default("https://api.ilovepdf.com"),
  ILOVE_TIMEOUT_MS: z.coerce.number().int().min(5000).max(180000).default(90000),

  // CloudConvert (document compression fallback).
  CLOUDCONVERT_API: z.string().default(""),
  CLOUDCONVERT_API_URL: z.string().url().default("https://api.cloudconvert.com/v2"),

  // Documents — base64 JSON payloads must fit the platform request limit.
  DOCUMENT_MAX_BYTES: z.coerce.number().int().min(65_536).max(4_000_000).default(3_000_000),

  // Auth (Better Auth) + admin email OTP (Resend).
  BETTER_AUTH_SECRET: z.string().default(""),
  BETTER_AUTH_URL: z.string().default(""),
  DOCKKEY_APP_ORIGIN: z.string().default(""),
  ADMIN_EMAILS: z.string().default("rielakuonza3@gmail.com"),
  // GOOGLE_CLIENT_ID is the Web OAuth client used to verify ID tokens.
  // GOOGLE_WEB_CLIENT_ID lets a deployment name it explicitly, while
  // GOOGLE_ANDROID_CLIENT_ID is informational only (the Android client is
  // matched by package name + signing SHA-1 inside Google Play Services).
  GOOGLE_CLIENT_ID: z.string().default(""),
  GOOGLE_WEB_CLIENT_ID: z.string().default(""),
  GOOGLE_ANDROID_CLIENT_ID: z.string().default(""),
  GOOGLE_CLIENT_SECRET: z.string().default(""),
  RESEND_API_KEY: z.string().default(""),
  RESEND_FROM: z.string().default(""),
  OTP_EXPIRES_SECONDS: z.coerce.number().int().min(60).max(1800).default(300),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(3),
  OTP_COOLDOWN_SECONDS: z.coerce.number().int().min(10).max(600).default(60),

  // APK hosting (DBbyte object storage). Keys are server-side only.
  DBBYTE_API_KEY: z.string().default(""),
  DBBYTE_API_URL: z.string().url().default("https://api.dbbyte.com"),
  DBBYTE_BUCKET: z.string().default("dockkey"),
  DBBYTE_PUBLIC_BASE_URL: z.string().default(""),
  RELEASE_PUBLISH_TOKEN: z.string().default(""),

  // Payments (DOKU). Values are filled once the merchant registration is active.
  DOKU_CLIENT_ID: z.string().default(""),
  DOKU_SECRET_KEY: z.string().default(""),
  DOKU_BASE_URL: z.string().url().default("https://api.doku.com"),
  DOKU_IS_PRODUCTION: z.enum(["true", "false"]).default("true"),

  // Vectorizer.AI
  VECTORIZER_API_ID: z.string().default(""),
  VECTORIZER_API_SECRET: z.string().default(""),
  VECTORIZER_BASE_URL: z.string().url().default("https://api.vectorizer.ai/api/v1"),
  VECTORIZER_TIMEOUT_MS: z.coerce.number().int().min(5000).max(120000).default(60000),
  VECTORIZER_MAX_IMAGE_BYTES: z.coerce.number().int().min(1024).max(20_000_000).default(4_000_000),
  VECTORIZE_MAINTENANCE: z.enum(["true", "false"]).default("false"),

  // Audius music (official public API). The bearer token is optional; the
  // public endpoints work without it but a token raises the rate limit.
  AUDIUS_API_URL: z.string().url().default("https://api.audius.co"),
  AUDIUS_MUSIC_API: z.string().default(""),
  AUDIUS_BEARER_TOKEN: z.string().default(""),
  AUDIUS_TIMEOUT_MS: z.coerce.number().int().min(5000).max(60000).default(20000)
});

export type AppConfig = z.infer<typeof schema> & { IS_PRODUCTION: boolean };

/**
 * iLoveAPI project keys are copied from the console and sometimes carry a
 * trailing dot or stray whitespace; strip both before sending them anywhere.
 */
export function normalizeProjectKey(value: string): string {
  return value.trim().replace(/\.+$/, "");
}

/** Web OAuth client ID: the audience of Google ID tokens. */
export function googleWebClientId(config: AppConfig): string {
  return config.GOOGLE_WEB_CLIENT_ID || config.GOOGLE_CLIENT_ID;
}

/** FastSaver key, accepting the `FASTSEVER_API` alias used in some env files. */
export function fastSaverKey(config: AppConfig): string {
  return config.FASTSAVER_API_KEY || config.FASTSEVER_API;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

let cached: AppConfig | undefined;

/**
 * Lazily parsed so that an invalid environment produces a controlled 503 from
 * the handler instead of crashing the function at import time.
 */
export function getConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (env === process.env && cached) return cached;
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const keys = [...new Set(parsed.error.issues.map((i) => i.path.join(".")))].join(", ");
    throw new ConfigError(`Konfigurasi backend tidak valid: ${keys}`);
  }
  // Vercel always sets VERCEL; treat any Vercel deployment as production for rate-limit safety.
  const config: AppConfig = { ...parsed.data, IS_PRODUCTION: parsed.data.NODE_ENV === "production" || Boolean(env.VERCEL) };
  if (env === process.env) cached = config;
  return config;
}

export function resetConfigCache() {
  cached = undefined;
}
