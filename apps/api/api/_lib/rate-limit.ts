import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getConfig } from "./config.js";
import { getClientIp, errorResponse } from "./http.js";
import { checkLocalLimit, type LocalBucket } from "./rate-limit-local.js";

/**
 * Limiters are cached per policy, not per process. A single shared limiter made
 * every route fall back to `RATE_LIMIT_REQUESTS`, so tighter routes (admin OTP
 * at 3/min, document at 4/min) were quietly allowed the global allowance.
 */
const limiters = new Map<string, Ratelimit>();
let redisClient: Redis | undefined;
const localBuckets = new Map<string, LocalBucket>();

export type RateLimitOptions = {
  prefix?: string;
  limit?: number;
  windowSeconds?: number;
};

export type RateLimitPolicy = {
  prefix: string;
  limit: number;
  windowSeconds: number;
};

export function resolveRateLimitPolicy(
  options: RateLimitOptions,
  defaults: { RATE_LIMIT_REQUESTS: number; RATE_LIMIT_WINDOW_SECONDS: number }
): RateLimitPolicy {
  return {
    prefix: options.prefix ?? "api",
    limit: options.limit ?? defaults.RATE_LIMIT_REQUESTS,
    windowSeconds: options.windowSeconds ?? defaults.RATE_LIMIT_WINDOW_SECONDS
  };
}

export function limiterCacheKey(limit: number, windowSeconds: number): string {
  return `${limit}:${windowSeconds}`;
}

function getRedis(): Redis | undefined {
  const config = getConfig();
  if (!config.UPSTASH_REDIS_REST_URL || !config.UPSTASH_REDIS_REST_TOKEN) return undefined;
  if (!redisClient) {
    redisClient = new Redis({
      url: config.UPSTASH_REDIS_REST_URL,
      token: config.UPSTASH_REDIS_REST_TOKEN
    });
  }
  return redisClient;
}

function getLimiter(limit: number, windowSeconds: number): Ratelimit | undefined {
  const redis = getRedis();
  if (!redis) return undefined;
  const key = limiterCacheKey(limit, windowSeconds);
  const cached = limiters.get(key);
  if (cached) return cached;
  const created = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
    prefix: "dockkey:api",
    analytics: false
  });
  limiters.set(key, created);
  return created;
}

export async function enforceRateLimit(req: VercelRequest, res: VercelResponse, options: RateLimitOptions = {}): Promise<boolean> {
  const config = getConfig();
  const { prefix, limit, windowSeconds } = resolveRateLimitPolicy(options, config);
  const ip = getClientIp(req);
  const bucketKey = `${prefix}:${ip}`;
  const distributed = getLimiter(limit, windowSeconds);

  if (distributed) {
    try {
      const result = await distributed.limit(bucketKey);
      res.setHeader("X-RateLimit-Limit", String(result.limit));
      res.setHeader("X-RateLimit-Remaining", String(result.remaining));
      if (!result.success) {
        res.setHeader("Retry-After", String(Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))));
        errorResponse(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.");
        return false;
      }
      return true;
    } catch {
      errorResponse(res, 503, "RATE_LIMIT_UNAVAILABLE", "Proteksi penggunaan sedang tidak tersedia.");
      return false;
    }
  }

  if (config.IS_PRODUCTION) {
    errorResponse(res, 503, "RATE_LIMIT_NOT_CONFIGURED", "Backend belum dikonfigurasi dengan penyimpanan rate limit.");
    return false;
  }

  const local = checkLocalLimit(localBuckets, bucketKey, limit, windowSeconds);
  res.setHeader("X-RateLimit-Limit", String(limit));
  res.setHeader("X-RateLimit-Remaining", String(local.remaining));
  if (!local.allowed) {
    res.setHeader("Retry-After", String(local.retryAfter));
    errorResponse(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.");
    return false;
  }
  return true;
}