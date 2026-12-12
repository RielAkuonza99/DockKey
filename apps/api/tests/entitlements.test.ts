import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FREE_LIMITS,
  isUnlimited,
  normalizeLimits,
  remainingFor,
  todayPeriod
} from "../api/_lib/entitlements.js";

describe("entitlements", () => {
  it("falls back to Free limits for empty or invalid data", () => {
    assert.deepEqual(normalizeLimits(null), FREE_LIMITS);
    assert.deepEqual(normalizeLimits({ media: "10" }), FREE_LIMITS);
  });

  it("keeps known numeric limits and unlimited markers", () => {
    assert.deepEqual(normalizeLimits({ media: 20, removebg: -1 }), {
      ...FREE_LIMITS,
      media: 20,
      removebg: -1
    });
  });

  it("detects fully unlimited plans", () => {
    assert.equal(isUnlimited({ activation: -1, media: -1, removebg: -1, vectorize: -1 }), true);
    assert.equal(isUnlimited({ activation: -1, media: -1, removebg: -1, vectorize: 5 }), false);
  });

  it("never reports negative remaining usage", () => {
    assert.equal(remainingFor(3, 1), 2);
    assert.equal(remainingFor(3, 9), 0);
    assert.equal(remainingFor(-1, 99), null);
  });

  it("uses a UTC day key", () => {
    assert.equal(todayPeriod(new Date("2026-12-12T23:59:59Z")), "2026-12-12");
    assert.equal(todayPeriod(new Date("2026-12-13T00:00:00Z")), "2026-12-13");
  });
});
