import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { limiterCacheKey, resolveRateLimitPolicy } from "../api/_lib/rate-limit.js";
import { checkLocalLimit } from "../api/_lib/rate-limit-local.js";

const defaults = { RATE_LIMIT_REQUESTS: 5, RATE_LIMIT_WINDOW_SECONDS: 60 };

describe("resolveRateLimitPolicy", () => {
  it("uses the global allowance when a route does not ask for its own", () => {
    assert.deepEqual(resolveRateLimitPolicy({}, defaults), { prefix: "api", limit: 5, windowSeconds: 60 });
  });

  it("keeps a route's tighter limit instead of collapsing it to the global one", () => {
    const adminOtp = resolveRateLimitPolicy({ prefix: "admin-otp", limit: 3, windowSeconds: 60 }, defaults);
    assert.deepEqual(adminOtp, { prefix: "admin-otp", limit: 3, windowSeconds: 60 });

    const media = resolveRateLimitPolicy({ prefix: "media-resolve", limit: 10 }, defaults);
    assert.equal(media.limit, 10);
    assert.equal(media.windowSeconds, 60);
  });

  it("keeps a route's wider window", () => {
    const policy = resolveRateLimitPolicy({ prefix: "music", limit: 30, windowSeconds: 300 }, defaults);
    assert.equal(policy.windowSeconds, 300);
  });
});

describe("limiterCacheKey", () => {
  it("separates limiters that share a limit but differ in window", () => {
    assert.notEqual(limiterCacheKey(10, 60), limiterCacheKey(10, 300));
  });

  it("reuses one limiter for the same policy", () => {
    assert.equal(limiterCacheKey(3, 60), limiterCacheKey(3, 60));
    assert.notEqual(limiterCacheKey(3, 60), limiterCacheKey(5, 60));
  });
});

describe("checkLocalLimit", () => {
  it("allows exactly the route limit and blocks the next request", () => {
    const buckets = new Map();
    for (let i = 0; i < 4; i += 1) {
      assert.equal(checkLocalLimit(buckets, "document:1.2.3.4", 4, 60).allowed, true);
    }
    const blocked = checkLocalLimit(buckets, "document:1.2.3.4", 4, 60);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfter > 0 && blocked.retryAfter <= 60);
  });

  it("keeps separate buckets per route prefix so a busy route cannot exhaust another", () => {
    const buckets = new Map();
    for (let i = 0; i < 3; i += 1) {
      checkLocalLimit(buckets, "admin-otp:1.2.3.4", 3, 60);
    }
    assert.equal(checkLocalLimit(buckets, "admin-otp:1.2.3.4", 3, 60).allowed, false);
    assert.equal(checkLocalLimit(buckets, "media-resolve:1.2.3.4", 10, 60).allowed, true);
  });

  it("reports the remaining allowance inside the window", () => {
    const buckets = new Map();
    assert.equal(checkLocalLimit(buckets, "music:9.9.9.9", 30, 60).remaining, 29);
    assert.equal(checkLocalLimit(buckets, "music:9.9.9.9", 30, 60).remaining, 28);
  });

  it("resets the bucket once the window has passed", () => {
    const buckets = new Map();
    const start = 1_000_000;
    checkLocalLimit(buckets, "preset:1.1.1.1", 1, 60, start);
    assert.equal(checkLocalLimit(buckets, "preset:1.1.1.1", 1, 60, start + 1).allowed, false);
    assert.equal(checkLocalLimit(buckets, "preset:1.1.1.1", 1, 60, start + 61_000).allowed, true);
  });
});